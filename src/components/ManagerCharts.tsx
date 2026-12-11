import { Star } from 'lucide-react';

interface ChartsProps {
  dailyOrders: { label: string; orders: number; revenue: number }[];
  monthlyRevenue: { label: string; revenue: number; orders: number }[];
  popularFoods: { name: string; quantity: number; revenue: number }[];
  ratingDistribution: { stars: number; count: number }[];
}

export function ManagerCharts({
  dailyOrders,
  monthlyRevenue,
  popularFoods,
  ratingDistribution,
}: ChartsProps) {
  const maxDailyOrders = Math.max(1, ...dailyOrders.map((d) => d.orders));
  const maxMonthlyRev = Math.max(1, ...monthlyRevenue.map((m) => m.revenue));
  const maxPopularQty = Math.max(1, ...popularFoods.map((p) => p.quantity));
  const totalRatingCount = Math.max(
    1,
    ratingDistribution.reduce((sum, r) => sum + r.count, 0),
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Daily Orders Bar Chart */}
      <div className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F281E]">Daily Orders</h3>
            <p className="text-xs text-[#6B7971]">Last 7 days order volume</p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#163829]">
            {dailyOrders.reduce((s, d) => s + d.orders, 0)} orders
          </span>
        </div>

        <div className="h-44 flex items-end justify-between gap-2 pt-4">
          {dailyOrders.map((day) => {
            const heightPct = Math.max(6, Math.round((day.orders / maxDailyOrders) * 100));
            return (
              <div key={day.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="font-mono-tabular text-[11px] font-semibold text-[#0F281E]">
                  {day.orders}
                </span>
                <div className="w-full max-w-[36px] bg-[#F4EFE6] rounded-t-md h-28 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-[#163829] rounded-t-md transition-all duration-300"
                    style={{ height: `${day.orders === 0 ? 4 : heightPct}%` }}
                    title={`${day.label}: ${day.orders} orders ($${day.revenue.toFixed(2)})`}
                  />
                </div>
                <span className="text-[11px] text-[#5A6B62] font-medium">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Monthly Revenue Chart */}
      <div className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F281E]">Monthly Revenue</h3>
            <p className="text-xs text-[#6B7971]">6-month gross kitchen sales</p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#B58428]">
            ${monthlyRevenue.reduce((s, m) => s + m.revenue, 0).toFixed(2)}
          </span>
        </div>

        <div className="h-44 flex items-end justify-between gap-3 pt-4">
          {monthlyRevenue.map((month) => {
            const heightPct = Math.max(6, Math.round((month.revenue / maxMonthlyRev) * 100));
            return (
              <div key={month.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="font-mono-tabular text-[11px] font-semibold text-[#0F281E]">
                  ${Math.round(month.revenue)}
                </span>
                <div className="w-full max-w-[42px] bg-[#F4EFE6] rounded-t-md h-28 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-[#C6973F] rounded-t-md transition-all duration-300"
                    style={{ height: `${month.revenue === 0 ? 4 : heightPct}%` }}
                    title={`${month.label}: $${month.revenue.toFixed(2)} (${month.orders} orders)`}
                  />
                </div>
                <span className="text-[11px] text-[#5A6B62] font-medium">{month.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Popular Food Breakdown */}
      <div className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0F281E]">Popular Food</h3>
          <p className="text-xs text-[#6B7971]">Top-selling dishes by quantity ordered</p>
        </div>

        {popularFoods.length === 0 ? (
          <p className="text-sm text-[#5A6B62] py-8 text-center">No order data yet.</p>
        ) : (
          <div className="space-y-3.5">
            {popularFoods.map((item) => {
              const pct = Math.round((item.quantity / maxPopularQty) * 100);
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F281E] truncate pr-3">
                      {item.name}
                    </span>
                    <span className="font-mono-tabular text-[#4A5A52] shrink-0">
                      {item.quantity} sold · ${item.revenue.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#F4EFE6] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#163829] rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Customer Ratings Distribution */}
      <div className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0F281E]">Customer Ratings</h3>
          <p className="text-xs text-[#6B7971]">Published verified rating distribution</p>
        </div>

        <div className="space-y-3">
          {ratingDistribution.map((row) => {
            const pct = Math.round((row.count / totalRatingCount) * 100);
            return (
              <div key={row.stars} className="flex items-center gap-3 text-xs">
                <div className="w-12 flex items-center gap-1 font-mono-tabular font-semibold text-[#0F281E] shrink-0">
                  <span>{row.stars}</span>
                  <Star className="w-3.5 h-3.5 fill-[#C6973F] text-[#C6973F]" />
                </div>
                <div className="flex-1 h-2.5 bg-[#F4EFE6] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C6973F] rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-14 text-right font-mono-tabular text-[#4A5A52] shrink-0">
                  {row.count} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
