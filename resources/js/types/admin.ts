import type {
    ArticleLayout,
    DeliveryMethod,
    FulfillmentStatus,
    PaymentStatus,
    ProductItem,
    ProductType,
} from './storefront';

export interface AdminFlash {
    success?: string | null;
    error?: string | null;
}

export interface AdminDashboardMetrics {
    total_orders: number;
    paid_orders: number;
    fulfilled_orders: number;
    total_revenue_idr: number;
    active_products: number;
    total_products: number;
    failed_automations: number;
    published_articles: number;
    draft_articles: number;
    total_articles: number;
}

export interface AdminRecentArticle {
    id: number;
    title: string;
    slug: string;
    category: string;
    cover_image_url: string | null;
    layout: ArticleLayout;
    is_published: boolean;
    published_at: string | null;
    created_at: string | null;
}

export interface AdminRecentOrder {
    id: number;
    order_code: string;
    customer_name: string;
    product_type: ProductType;
    product_name: string;
    total_idr: number;
    payment_status: PaymentStatus;
    fulfillment_status: FulfillmentStatus;
    created_at: string | null;
}

export interface AdminDashboardProps {
    metrics: AdminDashboardMetrics;
    recentOrders: AdminRecentOrder[];
    recentArticles: AdminRecentArticle[];
}

export interface AdminProductItem extends ProductItem {
    orders_count: number;
    created_at: string | null;
    updated_at: string | null;
}

export interface AdminProductsIndexProps {
    products: AdminProductItem[];
}

export interface AdminProductEditProps {
    product: AdminProductItem;
}

export interface AdminOrderItem {
    id: number;
    order_code: string;
    product_id: number;
    product_type: ProductType;
    product_name: string;
    product_country: string;
    customer_name: string;
    customer_email: string;
    customer_whatsapp: string;
    delivery_method: DeliveryMethod;
    delivery_address: string | null;
    departure_date: string;
    duration_days: number;
    currency_code: string;
    subtotal_idr: number;
    deposit_idr: number;
    total_idr: number;
    payment_status: PaymentStatus;
    fulfillment_status: FulfillmentStatus;
    fulfillment_code: string | null;
    midtrans_transaction_id: string | null;
    paid_at: string | null;
    created_at: string | null;
    automation_logs_count: number;
}

export interface AdminOrdersIndexProps {
    orders: AdminOrderItem[];
}

export type AutomationLogDirection =
    | 'inbound_doku'
    | 'inbound_midtrans'
    | 'outbound_n8n'
    | 'inbound_callback';

export type AutomationLogStatus = 'success' | 'failed';

export interface AdminAutomationLogItem {
    id: number;
    order_id: number | null;
    order_code: string | null;
    product_type: ProductType | null;
    direction: AutomationLogDirection | string;
    endpoint: string;
    payload: Record<string, unknown>;
    response_status: number | null;
    response_body: string | null;
    status: AutomationLogStatus | string;
    error_message: string | null;
    created_at: string | null;
}

export interface AdminAutomationLogMetrics {
    total: number;
    success_count: number;
    failed_count: number;
}

export interface AdminAutomationLogsIndexProps {
    logs: AdminAutomationLogItem[];
    metrics: AdminAutomationLogMetrics;
}

export interface AdminArticleItem {
    id: number;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    cover_image: string | null;
    cover_image_url: string | null;
    is_local_cover_image: boolean;
    layout: ArticleLayout;
    is_published: boolean;
    published_at: string | null;
    created_at: string | null;
    updated_at: string | null;
}

export interface AdminArticlesIndexProps {
    articles: AdminArticleItem[];
}

export interface AdminArticleEditProps {
    article: AdminArticleItem;
}
