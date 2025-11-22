import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Truck, Archive, ArrowRight, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

// 1. Define Types
interface MoveHistoryItem {
    id: string;
    product: string;
    quantity: number;
    fromLocation: string;
    toLocation: string;
    action: 'received' | 'shipped' | 'adjusted';
    status: 'completed' | 'pending' | 'cancelled';
    timestamp: string;
}

// 2. Mock Data
const mockMoveHistory: MoveHistoryItem[] = [
    {
        id: "MVE-1004",
        product: "Copper Wire (Red)",
        quantity: 500,
        fromLocation: "Vendor A",
        toLocation: "Warehouse Aisle 3",
        action: 'received',
        status: 'completed',
        timestamp: "2025-11-21 14:30:00",
    },
    {
        id: "MVE-1003",
        product: "Desk",
        quantity: 5,
        fromLocation: "Warehouse Aisle 1",
        toLocation: "Loading Dock 2",
        action: 'shipped',
        status: 'completed',
        timestamp: "2025-11-20 09:15:00",
    },
    {
        id: "MVE-1002",
        product: "Chair",
        quantity: 10,
        fromLocation: "Aisle 4",
        toLocation: "Quarantine Bay",
        action: 'adjusted',
        status: 'pending',
        timestamp: "2025-11-19 16:00:00",
    },
    {
        id: "MVE-1001",
        product: "Table",
        quantity: 5,
        fromLocation: "Warehouse Aisle 1",
        toLocation: "Customer XYZ",
        action: 'shipped',
        status: 'completed',
        timestamp: "2025-11-18 11:45:00",
    },
];

const MoveHistoryPage = () => {
    const navigate = useNavigate();

    // Calculations for Top Stats
    const totalMoves = mockMoveHistory.length;
    const totalQuantityMoved = mockMoveHistory.reduce((sum, item) => sum + item.quantity, 0);
    const movesCompleted = mockMoveHistory.filter(item => item.status === 'completed').length;

    // Helper functions for dynamic rendering
    const getStatusColor = (status: MoveHistoryItem['status']) => {
        switch (status) {
            case 'completed':
                return "bg-green-500";
            case 'pending':
                return "bg-yellow-500";
            case 'cancelled':
                return "bg-red-500";
            default:
                return "bg-gray-400";
        }
    };

    const getActionDetails = (item: MoveHistoryItem) => {
        switch (item.action) {
            case 'received':
                return {
                    desc: `${item.quantity} units of ${item.product} received from ${item.fromLocation}.`,
                    icon: <Archive size={16} className="text-blue-500" />,
                    title: `IN: Received ${item.product}`
                };
            case 'shipped':
                return {
                    desc: `${item.quantity} units of ${item.product} shipped to ${item.toLocation}.`,
                    icon: <Truck size={16} className="text-orange-500" />,
                    title: `OUT: Shipped ${item.product}`
                };
            case 'adjusted':
                return {
                    desc: `${item.quantity} units of ${item.product} moved from ${item.fromLocation} to ${item.toLocation} for adjustment.`,
                    icon: <ArrowRight size={16} className="text-purple-500" />,
                    title: `INTERNAL: Adjusted ${item.product}`
                };
            default:
                return { desc: `Move ID ${item.id} action.`, icon: null, title: `Move ID ${item.id}` };
        }
    };

    return (
        <div>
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

            <div className="min-h-screen bg-gray-50 p-8">

                <h1 className="text-2xl font-semibold text-gray-900 mb-6">Inventory Move History</h1>

                {/* Summary/Stats at the Top */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

                    {/* Card: Total Moves */}
                    <Card className="rounded-xl shadow-lg border border-gray-200 bg-white p-5">
                        <CardHeader className="p-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                                Total Move Records
                                <Clock size={20} className="text-gray-400" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="text-4xl font-extrabold text-gray-900">{totalMoves}</div>
                            <p className="text-xs text-gray-600 mt-1">Total transactions logged</p>
                        </CardContent>
                    </Card>

                    {/* Card: Total Quantity Moved (TARGET CARD) */}
                    <Card className="rounded-xl shadow-lg border border-gray-200 bg-white p-5">
                        <CardHeader className="p-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                                Total Quantity Moved
                                <Archive size={20} className="text-green-500" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {/* UPDATED: Changed text-green-700 to text-cyan-600 for a pastel look */}
                            <div className="text-4xl font-extrabold text-cyan-600">{totalQuantityMoved}</div>
                            <p className="text-xs text-gray-600 mt-1">Units processed in records</p>
                        </CardContent>
                    </Card>

                    {/* Card: Moves Completed */}
                    <Card className="rounded-xl shadow-lg border border-gray-200 bg-white p-5">
                        <CardHeader className="p-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                                Completed Moves
                                <Truck size={20} className="text-blue-500" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="text-4xl font-extrabold text-gray-900">{movesCompleted}</div>
                            <p className="text-xs text-gray-600 mt-1">{totalMoves - movesCompleted} pending or cancelled</p>
                        </CardContent>
                    </Card>
                </div>

                {/* History Timeline Card (Main Content) */}
                <div className="px-0">
                    <Card className="rounded-xl shadow-lg border border-gray-200 bg-white">
                        <CardHeader className="pb-3 border-b border-gray-100 p-6">
                            <CardTitle className="text-lg font-semibold text-gray-900">Detailed Movement Timeline</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-8 p-6">
                            {mockMoveHistory.map((item, idx) => {
                                const details = getActionDetails(item);
                                const isLastItem = idx === mockMoveHistory.length - 1;

                                return (
                                    <div key={item.id} className="relative flex items-start gap-5">

                                        {/* Vertical Line Connector */}
                                        {!isLastItem && (
                                            <div className="absolute top-4 left-[6px] h-full w-px bg-gray-200" />
                                        )}

                                        {/* Status Dot and Icon */}
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className={`w-3 h-3 rounded-full mt-1 ${getStatusColor(item.status)}`} />
                                            <div className="mt-1 p-1 rounded-full bg-white border border-gray-200 shadow-sm">
                                                {details.icon}
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 pb-4">
                                            {/* Title: Action and ID */}
                                            <div className="font-semibold text-gray-900 flex items-center gap-2">
                                                {details.title}
                                                <span className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200">
                                                    {item.id}
                                                </span>
                                            </div>

                                            {/* Timestamp and Status Badge */}
                                            <div className="flex items-center gap-3 mt-1">
                                                <div className="text-xs text-gray-600 flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {item.timestamp}
                                                </div>
                                                <span
                                                    className={`text-xs font-medium px-3 py-0.5 rounded-full ${item.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                        item.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-red-100 text-red-700'
                                                        }`}
                                                >
                                                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                                </span>
                                            </div>

                                            {/* Description */}
                                            <div className="text-sm text-gray-700 mt-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                                                {details.desc}
                                            </div>

                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default MoveHistoryPage;