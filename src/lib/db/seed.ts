import { DatabaseService } from './index';

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Initialize database
    await DatabaseService.initialize();
    
    // Seed with default data
    await DatabaseService.seed();
    
    console.log('✅ Database seeding completed successfully!');
    console.log('📊 P.O.D. Box database is ready with:');
    console.log('   • Default Web3 apps (Jito, Bonk, Sanctum, Drift, Magic Eden)');
    console.log('   • Database tables and indexes');
    console.log('   • Ready for user registrations and notifications');
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  } finally {
    DatabaseService.close();
  }
}

// Run the seed function
seed();
