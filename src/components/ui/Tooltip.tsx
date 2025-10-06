'use client';
import * as Tooltip from '@radix-ui/react-tooltip';

export default function Tip({ label, children }: any) {
  return (
    <Tooltip.Provider delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Content className="rounded-md bg-black px-2 py-1 text-xs text-white shadow-lg">
          {label}
        </Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}