<?php

namespace App\Listeners;

use App\Events\OrderPaid;
use App\Services\N8nAutomationService;

class TriggerN8nOrderFulfillment
{
    /**
     * Create the event listener.
     */
    public function __construct(
        private readonly N8nAutomationService $n8nAutomationService,
    ) {}

    /**
     * Handle the event synchronously and log the outbound n8n webhook result.
     */
    public function handle(OrderPaid $event): void
    {
        $this->n8nAutomationService->dispatchOrderPaid($event->order);
    }
}
