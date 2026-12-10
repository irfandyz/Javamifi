<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\AutomationLog;
use Inertia\Inertia;
use Inertia\Response;

class AdminAutomationLogController extends Controller
{
    /**
     * Display the automation audit log monitor with summary metrics.
     */
    public function index(): Response
    {
        $metrics = [
            'total' => AutomationLog::query()->count(),
            'success_count' => AutomationLog::query()->where('status', 'success')->count(),
            'failed_count' => AutomationLog::query()->where('status', 'failed')->count(),
        ];

        $logs = AutomationLog::query()
            ->with('order:id,order_code,product_type')
            ->latest('id')
            ->limit(100)
            ->get()
            ->map(static fn (AutomationLog $log): array => [
                'id' => $log->id,
                'order_id' => $log->order_id,
                'order_code' => $log->order?->order_code,
                'product_type' => $log->order?->product_type,
                'direction' => $log->direction,
                'endpoint' => $log->endpoint,
                'payload' => $log->payload ?? [],
                'response_status' => $log->response_status,
                'response_body' => $log->response_body,
                'status' => $log->status,
                'error_message' => $log->error_message,
                'created_at' => $log->created_at?->toIso8601String(),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/automation-logs/index', [
            'logs' => $logs,
            'metrics' => $metrics,
        ]);
    }
}
