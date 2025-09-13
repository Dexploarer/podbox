"use client";

import "@dialectlabs/react-ui/index.css";
import { DialectSolanaSdk } from "@dialectlabs/react-sdk-blockchain-solana";
import { NotificationsButton } from "@dialectlabs/react-ui";
import { useWallet } from "@solana/wallet-adapter-react";

const dappAddress = process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS;

export function DialectNotificationComponent() {
  const { connected } = useWallet();

  // Only render the notification component when wallet is connected
  if (!connected) {
    return null;
  }

  return (
    <DialectSolanaSdk
      dappAddress={dappAddress}
      config={{
        environment: "production",
      }}
    >
      <NotificationsButton />
    </DialectSolanaSdk>
  );
}


