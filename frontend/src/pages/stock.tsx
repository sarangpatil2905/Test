import React, { useState, useMemo } from "react";
import { Search, Package, TrendingUp, DollarSign, AlertTriangle, X, ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

// 📦 Define the data structure for Stock items
interface StockItem {
    product: string;
    lotId: string;
    unitCost: number;
    onHand: number;
    scheduled: number;
}

// 📦 Initial Mock Data
const initialMockStockData: StockItem[] = [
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

// --- StockAdjustmentModal Component (Simulated Inline) ---
interface StockAdjustmentModalProps {
    item: StockItem;
    onClose: () => void;
    onSubmit: (item: StockItem, difference: number, reason: string) => void;
}

const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({ item, onClose, onSubmit }) => {
    const [difference, setDifference] = useState(0);
    const [reason, setReason] = useState("");
    const isIncrease = difference > 0;
    const isDecrease = difference < 0;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (difference === 0) {
            alert("Adjustment quantity cannot be zero.");
            return;
        }
        if (!reason.trim()) {
            alert("A reason for the adjustment is required.");
            return;
        }
        onSubmit(item, difference, reason);
    };

    const adjustmentTypeStyle = isIncrease
        ? "bg-green-100 border-green-300 text-green-700"
        : isDecrease
            ? "bg-red-100 border-red-300 text-red-700"
            : "bg-gray-100 border-gray-300 text-gray-700";

    // Calculate simulated new quantity
    const simulatedNewQuantity = item.onHand + difference;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 space-y-5 border border-gray-200">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                        Adjust Stock: <span className="text-[#377dff]">{item.product}</span>
                    </h2>
                    <button type="button" onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 transition">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                {/* Current Stock Info */}
                <div className="flex justify-around text-sm font-medium bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p>On Hand: <span className="font-bold text-gray-900">{item.onHand}</span></p>
                    <p>Lot: <span className="font-bold text-gray-900">{item.lotId}</span></p>
                    <p>Free: <span className="font-bold text-[#377dff]">{item.onHand - item.scheduled}</span></p>
                </div>

                {/* Adjustment Input */}
                <div className="space-y-3">
                    <label className="text-sm font-medium text-gray-700 block">Adjustment Quantity (e.g., +5 or -3)</label>
                    <div className="flex items-center gap-3">
                        <input
                            type="number"
                            value={difference === 0 ? "" : difference}
                            onChange={(e) => setDifference(parseInt(e.target.value) || 0)}
                            placeholder="Enter difference (+/-)"
                            className={`w-full p-2 border rounded-lg text-lg focus:outline-none focus:ring-2 ${adjustmentTypeStyle}`}
                            required
                        />
                        <span className={`px-3 py-2 rounded-full font-bold text-sm flex items-center gap-1 ${adjustmentTypeStyle}`}>
                            {isIncrease ? <><ArrowUp size={16} /> Increase</> : isDecrease ? <><ArrowDown size={16} /> Decrease</> : "No Change"}
                        </span>
                    </div>

                    {/* Simulated new stock level display */}
                    <div className="text-center py-2 text-sm text-gray-700 bg-blue-50 rounded-lg">
                        <span className="font-semibold">Simulated New On Hand:</span>
                        <span className={`font-bold ml-1 ${simulatedNewQuantity < 0 ? 'text-red-600' : 'text-blue-800'}`}>
                            {simulatedNewQuantity}
                        </span>
                    </div>

                    <label className="text-sm font-medium text-gray-700 block pt-3">Reason for Adjustment</label>
                    <select
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg bg-white text-gray-700 focus:ring-1 focus:ring-blue-300 transition appearance-none cursor-pointer"
                        required
                    >
                        <option value="">-- Select Reason --</option>
                        <option value="Inventory Count Error">Inventory Count Error</option>
                        <option value="Damage/Loss">Damage/Loss</option>
                        <option value="Return to Vendor">Return to Vendor</option>
                        <option value="Found Missing Stock">Found Missing Stock</option>
                    </select>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 text-sm font-medium text-white bg-[#377dff] rounded-lg hover:bg-[#2c65cc] transition disabled:bg-gray-400"
                        disabled={difference === 0 || !reason}
                    >
                        Confirm Adjustment
                    </button>
                </div>
            </form>
        </div>
    );
};

// --- StockPage Component ---

const StockPage = () => {
    // 1. 💡 Centralize Data State
    const [stockData, setStockData] = useState<StockItem[]>(initialMockStockData);

    // State Management for Modal and Search
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const calculateFreeToUse = (onHand: number, scheduled: number): number => {
        return onHand - scheduled;
    };

    // Use state data for filtering
    const filteredStockData = useMemo(() => {
        if (!searchTerm) return stockData;

        return stockData.filter(item =>
            item.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.lotId.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, stockData]); // Dependency added: stockData

    // Metrics still calculated on the primary (state) data
    const totalProducts = stockData.length;
    const totalOnHandValue = stockData.reduce((sum, item) => sum + (item.onHand * item.unitCost), 0);
    const totalFreeToUseQuantity = stockData.reduce((sum, item) => sum + calculateFreeToUse(item.onHand, item.scheduled), 0);

    const formatCurrency = (amount: number, currency: string = 'Rs') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount).replace('₹', currency + ' ');
    };

    const openAdjustmentModal = (item: StockItem) => {
        setSelectedItem(item);
        setIsModalOpen(true);
    };

    // 2. 💡 Function to handle modal submission and update state
    const handleModalSubmit = (item: StockItem, difference: number, reason: string) => {

        // Find the index of the item to update
        const itemIndex = stockData.findIndex(i => i.lotId === item.lotId);

        if (itemIndex > -1) {
            const newQuantity = item.onHand + difference;

            // Create a new updated item object
            const updatedItem = {
                ...item,
                onHand: newQuantity,
            };

            // Create a new copy of the stockData array
            const newStockData = [...stockData];

            // Replace the old item with the updated item
            newStockData[itemIndex] = updatedItem;

            // 3. Set the new state to trigger a UI update (rerender)
            setStockData(newStockData);

            // Optional: Show confirmation message
            console.log(
                `Adjustment: ${item.product} (${item.lotId}) adjusted by ${difference}. New Qty: ${newQuantity}. Reason: ${reason}`
            );
        }

        // Close modal
        setIsModalOpen(false);
        setSelectedItem(null);
    };

    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-gray-50">

            {/* Navbar */}
            <nav className="w-full bg-white sticky top-0 z-[100] border-b border-gray-100 shadow-xs">
                <div className="mx-auto flex items-center justify-around p-2">

                    {/* Logo */}
                    <div className="text-[20px] font-semibold tracking-tight flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#6CCFF6]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFD166]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#06D6A0]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#EF476F]"></span>
                        <span>StockMaster</span>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex items-center gap-8 text-[14px] font-medium text-gray-700">
                        <button
                            className="hover:text-black transition"
                            onClick={() => navigate("/dashboard")}
                        >
                            Dashboard
                        </button>

                        <button
                            className="hover:text-black transition"
                            onClick={() => navigate("/operations")}
                        >
                            Operations
                        </button>

                        <button
                            className="hover:text-black transition"
                            onClick={() => navigate("/stock")}
                        >
                            Products
                        </button>

                        <button
                            className="hover:text-black transition"
                            onClick={() => navigate("/movehistory")}
                        >
                            Move History
                        </button>

                        <button
                            className="hover:text-black transition"
                            onClick={() => navigate("/settings")}
                        >
                            Settings
                        </button>

                        {/* Hamburger/Menu Icon */}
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

                {/* --- 📈 Metric Cards --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="shadow-md transition hover:shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-500">Total Products</CardTitle>
                            <Package className="h-5 w-5 text-[#6CCFF6]" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalProducts} SKUs</div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-md transition hover:shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-500">Total On Hand Value</CardTitle>
                            <DollarSign className="h-5 w-5 text-[#06D6A0]" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-[#06D6A0]">
                                {formatCurrency(totalOnHandValue)}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-md transition hover:shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-500">Total Free to Use Qty</CardTitle>
                            <TrendingUp className="h-5 w-5 text-[#FFD166]" />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${totalFreeToUseQuantity < 50 ? 'text-[#EF476F]' : 'text-gray-900'}`}>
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
                                placeholder="Search products or lot ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:bg-white focus:ring-1 focus:ring-blue-300 transition"
                            />
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                                <Search size={18} className="text-gray-600" />
                            </button>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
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
                                    {/* Use filteredStockData (based on state) */}
                                    {filteredStockData.length > 0 ? (
                                        filteredStockData.map((item, idx) => {
                                            const freeToUse = calculateFreeToUse(item.onHand, item.scheduled);
                                            const isLowStock = freeToUse <= 10;

                                            const costBadgeBg = item.unitCost < 100 ? 'bg-[#E0F7FA]' : 'bg-[#FFF8E1]';
                                            const costBadgeText = item.unitCost < 100 ? 'text-[#00BCD4]' : 'text-[#FFD166]';
                                            const lowStockRowBg = isLowStock ? 'bg-[#FBE9E7]' : 'bg-white';

                                            return (
                                                <tr
                                                    key={item.lotId} // Use unique Lot ID as key
                                                    className={`border-b border-gray-100 hover:bg-gray-50 transition ${lowStockRowBg}`}
                                                >
                                                    <td className="py-2 px-4 font-medium text-gray-900">{item.product}</td>
                                                    <td className="py-2 px-4 text-gray-600 font-mono text-xs">{item.lotId}</td>
                                                    <td className="py-2 px-4">
                                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${costBadgeBg} ${costBadgeText}`}>
                                                            {formatCurrency(item.unitCost)}
                                                        </span>
                                                    </td>
                                                    <td className="py-2 px-4 font-bold text-gray-800">{item.onHand}</td>
                                                    <td className="py-2 px-4 text-orange-600">{item.scheduled}</td>
                                                    <td className="py-2 px-4 font-bold">
                                                        <div className="flex items-center gap-1">
                                                            <span className={isLowStock ? 'text-[#EF476F]' : 'text-[#377dff]'}>
                                                                {freeToUse}
                                                            </span>
                                                            {isLowStock && (
                                                                <AlertTriangle size={16} className="text-[#EF476F]" />
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-2 px-4">
                                                        <button
                                                            className="text-xs text-[#377dff] hover:text-white transition px-2 py-1 rounded-md border border-[#C5CAE9] bg-white hover:bg-[#377dff] shadow-sm"
                                                            onClick={() => openAdjustmentModal(item)}
                                                        >
                                                            Adjust Stock
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="text-center py-8 text-gray-500">
                                                No products found matching "{searchTerm}".
                                            </td>
                                        </tr>
                                    )}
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

            {/* Adjustment Modal Rendered Conditionally */}
            {isModalOpen && selectedItem && (
                <StockAdjustmentModal
                    item={selectedItem}
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={handleModalSubmit} // Pass the state-updating function
                />
            )}
        </div>
    );
};

export default StockPage;