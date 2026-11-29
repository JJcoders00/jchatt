package com.jjcoders.jchatt;

import android.app.job.JobParameters;
import android.app.job.JobService;

/**
 * Android 8-16 compliant JobScheduler worker that wakes cleanly even when the app
 * is swiped closed or the device reboots, flushing pending offline replies and
 * syncing missed encrypted deltas from Firebase RTDB.
 */
public class JChattSyncJobService extends JobService {
    private volatile boolean cancelled = false;

    @Override
    public boolean onStartJob(JobParameters params) {
        cancelled = false;
        new Thread(() -> {
            try {
                if (!cancelled) {
                    JChattSyncEngine.runDeltaSyncPass(getApplicationContext());
                }
            } catch (Exception ignored) {
            } finally {
                jobFinished(params, false);
            }
        }, "JChatt-JobSync").start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        cancelled = true;
        return true; // Reschedule automatically if interrupted before finishing
    }
}
