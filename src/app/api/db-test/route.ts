import { NextResponse } from 'next/server';
import { SimpleUserService } from '@/lib/db/simple-services';
import { SimpleAppService } from '@/lib/db/simple-services';
import { SimpleNotificationService } from '@/lib/db/simple-services';

export async function GET() {
  try {
    // Test database connectivity and services
    const [userStats, platformStats, notificationStats] = await Promise.all([
      SimpleUserService.getUserStats(),
      SimpleAppService.getPlatformStats(),
      SimpleNotificationService.getNotificationStats(),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Database connection successful!',
      data: {
        users: userStats,
        platform: platformStats,
        notifications: notificationStats,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Database test failed:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Database connection failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
