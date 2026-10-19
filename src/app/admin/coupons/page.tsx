import { CouponTable } from "@/components/admin/coupon-table";
import { adminGetCoupons } from "@/lib/data";

export default async function AdminCouponsPage() {
  const coupons = await adminGetCoupons();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
          Promotions & Incentives
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Discount Coupons
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Configure promo codes, percentage or fixed discounts, minimum cart values, and redemptions.
        </p>
      </div>

      <CouponTable coupons={coupons} />
    </div>
  );
}
