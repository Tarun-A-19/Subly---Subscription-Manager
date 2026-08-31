import { NativeModule, requireNativeModule } from 'expo';

import { ExpoUsageStatsModuleEvents } from './ExpoUsageStats.types';

declare class ExpoUsageStatsModule extends NativeModule<ExpoUsageStatsModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ExpoUsageStatsModule>('ExpoUsageStats');
