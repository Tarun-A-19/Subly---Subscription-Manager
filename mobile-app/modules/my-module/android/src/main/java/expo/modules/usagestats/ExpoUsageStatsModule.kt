package expo.modules.usagestats

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.os.Process
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ExpoUsageStatsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ExpoUsageStats")

    Function("checkPermission") {
      val context = appContext.reactContext ?: return@Function false
      val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
      val mode = appOps.unsafeCheckOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS,
        Process.myUid(),
        context.packageName
      )
      mode == AppOpsManager.MODE_ALLOWED
    }

    Function("getUsageStats") { startTime: Double, endTime: Double ->
      val context = appContext.reactContext ?: return@Function emptyList<Map<String, Any>>()
      val usageStatsManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
      
      val stats = usageStatsManager.queryUsageStats(
        UsageStatsManager.INTERVAL_DAILY,
        startTime.toLong(),
        endTime.toLong()
      )

      stats?.map {
        mapOf(
          "packageName" to it.packageName,
          "totalTimeInForeground" to it.totalTimeInForeground,
          "lastTimeUsed" to it.lastTimeUsed
        )
      } ?: emptyList()
    }
  }
}
