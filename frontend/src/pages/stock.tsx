import React from "react";
import { Search, Package, TrendingUp, DollarSign, AlertTriangle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

// 📦 Define the data structure for Stock items
interface StockItem {
    product: string;
    lotId: string;
    unitCost: number;
    onHand: number;
    scheduled: number;
}

// 📦 Mock Data for the Stock Page
const mockStockData: StockItem[] = [
    {
        product: "Desk",
        lotId: "LOT-001",
        unitCost: 3000,
        onHand: 50,
        scheduled: 5,
    },
    {
        product: "Table",
        lotId: "LOT-002",
        unitCost: 3000,
        onHand: 50,
        scheduled: 0,
    },
    {
        product: "Chair",
        lotId: "LOT-003",
        unitCost: 800,
        onHand: 120,
        scheduled: 20,
    },
    {
        product: "Copper Wire (Red)",
        lotId: "LOT-CU-9988",
        unitCost: 2.50,
        onHand: 550,
        scheduled: 500,
    },
];

const StockPage = () => {

    const calculateFreeToUse = (onHand: number, scheduled: number): number => {
        return onHand - scheduled;
    };

    const totalProducts = mockStockData.length;
    const totalOnHandValue = mockStockData.reduce((sum, item) => sum + (item.onHand * item.unitCost), 0);
    const totalFreeToUseQuantity = mockStockData.reduce((sum, item) => sum + calculateFreeToUse(item.onHand, item.scheduled), 0);

    const formatCurrency = (amount: number, currency: string = 'Rs') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount).replace('₹', currency + ' ');
    };

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Navbar - Consistent Structure */}
            <nav className="w-full bg-white sticky top-0 z-100 border-b border-gray-100 shadow-xs">
                <div className="mx-auto flex items-center justify-around p-2">
                    <div className="text-[20px] font-semibold tracking-tight flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#6CCFF6]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFD166]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#06D6A0]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#EF476F]"></span>
                        <span>StockMaster</span>
                    </div>

                    <div className="flex items-center gap-8 text-[14px] font-medium text-gray-700">
                        <button className="hover:text-black transition">Dashboard</button>
                        <button className="hover:text-black transition">Operations</button>
                        <button className="hover:text-black transition text-black font-bold border-b-2 border-black">Products</button>
                        <button className="hover:text-black transition">Move History</button>
                        <button className="hover:text-black transition">Settings</button>
                        <button className="px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-100 transition flex items-center gap-2">
                            <span className="w-5 h-[2px] bg-gray-700"></span>
                            <span className="w-5 h-[2px] bg-gray-700"></span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Page Container */}
            <div className="p-6">
                <p className="text-sm text-gray-500 mb-4">
                    Warehouse Inventory Details & Availability
                </p>

                {/* --- 📈 Metric Cards (Softer Shadows) --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

                    {/* Card 1: Total Products */}
                    <Card className="shadow-md transition hover:shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-500">Total Products</CardTitle>
                            <Package className="h-5 w-5 text-[#6CCFF6]" /> {/* Pastel Blue */}
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalProducts} SKUs</div>
                        </CardContent>
                    </Card>

                    {/* Card 2: Total On Hand Value */}
                    <Card className="shadow-md transition hover:shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-500">Total On Hand Value</CardTitle>
                            <DollarSign className="h-5 w-5 text-[#06D6A0]" /> {/* Pastel Green */}
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-[#06D6A0]">
                                {formatCurrency(totalOnHandValue)}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Card 3: Total Free to Use */}
                    <Card className="shadow-md transition hover:shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-500">Total Free to Use Qty</CardTitle>
                            <TrendingUp className="h-5 w-5 text-[#FFD166]" /> {/* Pastel Yellow */}
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${totalFreeToUseQuantity < 50 ? 'text-[#EF476F]' : 'text-gray-900'}`}> {/* Red/Black for visibility */}
                                {totalFreeToUseQuantity} Units
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Card (Notion-style Card) */}
                <Card className="rounded-xl shadow-lg border border-gray-100 bg-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-gray-100">
                        <CardTitle className="text-[18px] font-semibold text-gray-900">
                            Inventory Levels
                        </CardTitle>
                        <div className="flex items-center gap-3">
                            <input
                                type="text"
                                placeholder="Search products..."
                                className="p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:bg-white focus:ring-1 focus:ring-blue-300 transition"
                            />
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                                <Search size={18} className="text-gray-600" />
                            </button>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0"> {/* Remove padding for full-width table */}
                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm text-gray-700 border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-200 text-gray-600 font-medium bg-gray-50/50">
                                        <th className="text-left py-3 px-4">Product</th>
                                        <th className="text-left py-3 px-4">Lot ID</th>
                                        <th className="text-left py-3 px-4">Unit Cost</th>
                                        <th className="text-left py-3 px-4">On hand</th>
                                        <th className="text-left py-3 px-4">Scheduled/Ordered</th>
                                        <th className="text-left py-3 px-4">Free to Use</th>
                                        <th className="text-left py-3 px-4">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {mockStockData.map((item, idx) => {
                                        const freeToUse = calculateFreeToUse(item.onHand, item.scheduled);
                                        const isLowStock = freeToUse <= 10;

                                        // Pastel badge colors
                                        const costBadgeBg = item.unitCost < 100 ? 'bg-[#E0F7FA]' : 'bg-[#FFF8E1]';
                                        const costBadgeText = item.unitCost < 100 ? 'text-[#00BCD4]' : 'text-[#FFD166]';
                                        const lowStockRowBg = isLowStock ? 'bg-[#FBE9E7]' : 'bg-white'; // Very light red for low stock row

                                        return (
                                            <tr
                                                key={idx}
                                                className={`border-b border-gray-100 hover:bg-gray-50 transition ${lowStockRowBg}`}
                                            >
                                                <td className="py-2 px-4 font-medium text-gray-900">{item.product}</td>
                                                <td className="py-2 px-4 text-gray-600 font-mono text-xs">{item.lotId}</td>
                                                <td className="py-2 px-4">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${costBadgeBg} ${costBadgeText}`}>
                                                        {formatCurrency(item.unitCost)}
                                                    </span>
                                                </td>
                                                <td className="py-2 px-4">{item.onHand}</td>
                                                <td className="py-2 px-4 text-orange-600">{item.scheduled}</td>
                                                <td className="py-2 px-4 font-bold">
                                                    <div className="flex items-center gap-1">
                                                        <span className={isLowStock ? 'text-[#EF476F]' : 'text-[#377dff]'}>
                                                            {freeToUse}
                                                        </span>
                                                        {/* Fixed: Removed invalid 'title' prop */}
                                                        {isLowStock && (
                                                            <AlertTriangle size={16} className="text-[#EF476F]" />
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="py-2 px-4">
                                                    <button
                                                        className="text-xs text-[#377dff] hover:text-white transition px-2 py-1 rounded-md border border-[#C5CAE9] bg-white hover:bg-[#377dff] shadow-sm"
                                                        onClick={() => console.log(`Adjusting ${item.product}`)}
                                                    >
                                                        Adjust Stock
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer Note */}
                        <div className="p-4 border-t border-gray-100 bg-gray-50/50 rounded-b-xl">
                            <p className="text-sm text-gray-700">
                                Inventory is reconciled nightly. Any adjustments should be logged using the **Adjust Stock** button.
                            </p>
                        </div>

                    </CardContent>
                </Card>

            </div>
        </div>
    );
};

export default StockPage;