export type ProductType = 'esim' | 'pocket_wifi' | 'javasim';
export type RegionScope = 'single' | 'regional' | 'global';
export type DeliveryMethod = 'digital' | 'airport_pickup' | 'home_delivery';
export type PaymentStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';
export type PaymentMethod =
    | 'VIRTUAL_ACCOUNT_BCA'
    | 'VIRTUAL_ACCOUNT_BANK_MANDIRI'
    | 'VIRTUAL_ACCOUNT_BRI'
    | 'VIRTUAL_ACCOUNT_BNI'
    | 'VIRTUAL_ACCOUNT_BANK_PERMATA'
    | 'EMONEY_DANA'
    | 'EMONEY_OVO'
    | 'EMONEY_SHOPEE_PAY'
    | 'EMONEY_LINKAJA';
export type PaymentMethodCode = PaymentMethod;
export type DokuPaymentMethod = PaymentMethod;
export type FulfillmentStatus =
    | 'WAITING'
    | 'PROCESSING'
    | 'FULFILLED'
    | 'FAILED';

export type ProductTier =
    | '4G Savvy'
    | '4G Plus'
    | 'Ultra 5G'
    | 'GO'
    | 'MAX'
    | 'ULTRA'
    | 'Domestik'
    | 'Single'
    | 'Plus'
    | 'Regional';

export type PricingMode = 'daily' | 'package';
export type ArticleLayout = 'hero_top' | 'split_left' | 'split_right';

export interface StorefrontArticleSummary {
    id: number;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    layout: ArticleLayout;
    cover_image_url: string | null;
    published_at: string | null;
}

export interface StorefrontArticleDetail extends StorefrontArticleSummary {
    content: string;
    is_published?: boolean;
    updated_at?: string | null;
}

export interface StorefrontArticleShowProps {
    article: StorefrontArticleDetail;
    relatedArticles: StorefrontArticleSummary[];
}

export function getArticleLayoutLabel(layout: ArticleLayout): string {
    switch (layout) {
        case 'hero_top':
            return 'Cover Atas';
        case 'split_left':
            return 'Gambar Kiri';
        case 'split_right':
            return 'Gambar Kanan';
    }
}

export interface ProductSpecs {
    tier?: ProductTier | string;
    pricing_mode?: PricingMode;
    validity_days?: number | null;
    min_days?: number | null;
    coverage_summary?: string | null;
    network?: string;
    max_devices?: number;
    battery_hours?: number | null;
    activation?: string;
    fup_policy?: string;
}

export function isPackageProduct(
    product: Pick<ProductItem, 'type' | 'specs'>,
): boolean {
    return (
        (product.type === 'esim' || product.type === 'javasim') &&
        (product.specs?.pricing_mode ?? 'package') === 'package'
    );
}

export interface ProductItem {
    id: number;
    name: string;
    slug: string;
    type: ProductType;
    country: string;
    region_scope: RegionScope;
    quota_label: string;
    price_per_day_idr: number;
    deposit_idr: number;
    description: string;
    specs: ProductSpecs | null;
    is_active: boolean;
}

export interface StorefrontIndexProps {
    products: ProductItem[];
    articles?: StorefrontArticleSummary[];
}

export interface ProductCategoryPageProps {
    products: ProductItem[];
    initialSearch?: string;
}

export type JavasimPageProps = ProductCategoryPageProps;

export interface CheckoutPageProps {
    product: ProductItem;
    dokuCheckoutScriptUrl: string;
}

export interface OrderPaymentDetails {
    mode: 'direct_va' | 'checkout_popup';
    va_number: string | null;
    expired_at: string | null;
    how_to_pay_page: string | null;
    payment_url: string | null;
}

export interface OrderStatusPayload {
    order_code: string;
    product_name: string;
    product_type: ProductType;
    country: string;
    departure_date: string;
    duration_days: number;
    delivery_method: DeliveryMethod;
    subtotal_idr: number;
    deposit_idr: number;
    total_idr: number;
    payment_status: PaymentStatus;
    payment_method: PaymentMethod | string | null;
    payment_details: OrderPaymentDetails | null;
    fulfillment_status: FulfillmentStatus;
    paid_at: string | null;
    masked_email: string;
}

export interface OrderStatusPageProps {
    order: OrderStatusPayload | null;
    orderCode: string;
    dokuCheckoutScriptUrl: string;
}

export interface CheckoutApiSuccessData {
    order_code: string;
    payment_method: PaymentMethod | string;
    payment_details: OrderPaymentDetails;
    subtotal_idr: number;
    deposit_idr: number;
    total_idr: number;
}

export interface ApiResponse<T> {
    status: 'success' | 'error';
    data: T | null;
    message?: string;
    errors?: Record<string, string[]>;
}

const idrFormatter = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
});

export function formatIdr(amountIdr: number): string {
    return `Rp ${idrFormatter.format(Math.round(amountIdr))}`;
}

const COUNTRY_CODE_MAP: Record<string, string> = {
    indonesia: 'ID',
    jepang: 'JP',
    japan: 'JP',
    'korea selatan': 'KR',
    'south korea': 'KR',
    korea: 'KR',
    'asia tenggara': 'ASEAN',
    'singapura & malaysia': 'SG/MY',
    singapura: 'SG',
    malaysia: 'MY',
    vietnam: 'VN',
    china: 'CN',
    taiwan: 'TW',
    'hong kong': 'HK',
    'asia & australia': 'ASIA/AU',
    asia: 'ASIA',
    eropa: 'EU',
    europe: 'EU',
    'arab saudi': 'SA',
    'saudi arabia': 'SA',
    umrah: 'SA',
    global: 'GLOBAL',
};

export function getCountryCode(
    country: string,
    regionScope: RegionScope,
): string {
    if (regionScope === 'global') {
        return 'GLOBAL';
    }

    const normalized = country.trim().toLowerCase();

    if (COUNTRY_CODE_MAP[normalized]) {
        return COUNTRY_CODE_MAP[normalized];
    }

    for (const [key, code] of Object.entries(COUNTRY_CODE_MAP)) {
        if (normalized.includes(key)) {
            return code;
        }
    }

    const lettersOnly = country.replace(/[^a-zA-Z]/g, '').toUpperCase();

    return lettersOnly.slice(0, 2) || 'INTL';
}

export function getRegionScopeLabel(regionScope: RegionScope): string {
    switch (regionScope) {
        case 'single':
            return 'Single';
        case 'regional':
            return 'Regional';
        case 'global':
            return 'Global';
    }
}

export function getDeliveryMethodLabel(deliveryMethod: DeliveryMethod): string {
    switch (deliveryMethod) {
        case 'digital':
            return 'Pengiriman Digital Instan (Email)';
        case 'airport_pickup':
            return 'Airport Pickup — Booth Soekarno-Hatta 24 Jam';
        case 'home_delivery':
            return 'Home Delivery — Kurir H-1 ke Alamat';
    }
}

export function getPaymentMethodLabel(
    method: string | null | undefined,
): string {
    switch (method?.toUpperCase().trim()) {
        case 'VIRTUAL_ACCOUNT_BCA':
            return 'BCA Virtual Account';
        case 'VIRTUAL_ACCOUNT_BANK_MANDIRI':
            return 'Mandiri Virtual Account';
        case 'VIRTUAL_ACCOUNT_BRI':
            return 'BRI Virtual Account';
        case 'VIRTUAL_ACCOUNT_BNI':
            return 'BNI Virtual Account';
        case 'VIRTUAL_ACCOUNT_BANK_PERMATA':
            return 'Permata Virtual Account';
        case 'EMONEY_DANA':
            return 'DANA';
        case 'EMONEY_OVO':
            return 'OVO';
        case 'EMONEY_SHOPEE_PAY':
            return 'ShopeePay';
        case 'EMONEY_LINKAJA':
            return 'LinkAja';
        case 'QRIS':
            return 'QRIS (E-Wallet & Mobile Banking)';
        case 'CREDIT_CARD':
            return 'Kartu Kredit / Debit';
        default:
            return method?.trim() || 'DOKU Checkout';
    }
}

const idDateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

export function formatIndonesianDate(dateIso: string): string {
    const parsed = new Date(`${dateIso}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
        return dateIso;
    }

    return idDateFormatter.format(parsed);
}
