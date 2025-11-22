import React from "react";
import { Search, List, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

// 📦 Define the data structure for a Delivery Order
interface DeliveryOrder {
    reference: string;
    from: string;
    to: string;
    contact: string;
    scheduleDate: string;
    status: string;
}

// 📦 Mock data for Delivery Orders (Outbound)
const mockDeliveryOrders: DeliveryOrder[] = [
    {
        reference: "WH/OUT/0001",
        from: "WH/Stock1",
        to: "vendor", // Note: Swapped 'From' and 'To' compared to Receipts
        contact: "Azure Interior",
        scheduleDate: "—",
        status: "Ready",
    },
    {
        reference: "WH/OUT/0002",
        from: "WH/Stock1",
        to: "vendor",
        contact: "Azure Interior",
        scheduleDate: "—",
        status: "Ready",
    },
];


const DeliveryListPage = () => {
    const navigate = useNavigate();

    // 💡 Helper function to determine the status color
    const getStatusColor = (status: string) => {
        switch (status) {
            case "Ready":
                return "text-[#06D6A0]"; // Green
            case "Done":
                return "text-[#377dff]"; // Blue
            default:
                return "text-gray-700";
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Navbar - Kept consistent with the Receipts Page */}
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

                <Card className="rounded-2xl shadow-sm border border-gray-200 bg-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">

                        {/* Left Section */}
                        <div className="flex items-center gap-4">
                            <Button className="bg-[#252525] text-white px-4 py-1.5 rounded-xl text-sm hover:bg-[#333]">
                                NEW
                            </Button>

                            {/* Title Change */}
                            <CardTitle className="text-[17px] font-semibold text-gray-900">
                                Delivery
                            </CardTitle>
                        </div>

                        {/* Right Section: Search + Toggles + Upload */}
                        <div className="flex items-center gap-3">

                            {/* Search Icon (Simulates Search Field trigger) */}
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                                <Search size={18} />
                            </button>

                            {/* List View (Active by default, as per wireframe) */}
                            <button className="p-2 rounded-lg border border-gray-200 bg-gray-100 text-gray-900">
                                <List size={18} />
                            </button>

                            {/* Grid View */}
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                                <LayoutGrid size={18} />
                            </button>

                            {/* Upload Receipt (Changed to a general action, e.g., 'View Kanban' or 'Upload') */}
                            <Button className="bg-[#06D6A0] text-white px-4 py-2 rounded-xl text-sm hover:bg-[#0ecf96]"
                                onClick={() => navigate("/deliveryform")}>
                                Process Delivery
                            </Button>

                        </div>
                    </CardHeader>

                    <CardContent>

                        {/* Table */}
                        <table className="w-full text-sm text-gray-700">
                            <thead>
                                <tr className="border-b border-gray-200 text-gray-900 font-medium">
                                    <th className="text-left py-2">Reference</th>
                                    <th className="text-left py-2">From</th>
                                    <th className="text-left py-2">To</th>
                                    <th className="text-left py-2">Contact</th>
                                    <th className="text-left py-2">Schedule date</th>
                                    <th className="text-left py-2">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {mockDeliveryOrders.map((item, idx) => (
                                    <tr
                                        key={idx}
                                        className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                                    // Optional: Add a click handler to view delivery details
                                    // onClick={() => navigate(`/delivery/${item.reference}`)}
                                    >
                                        <td className="py-2 font-medium text-gray-900">{item.reference}</td>
                                        <td className="py-2">{item.from}</td>
                                        <td className="py-2">{item.to}</td>
                                        <td className="py-2 text-[#377dff]">{item.contact}</td>
                                        <td className="py-2">{item.scheduleDate}</td>
                                        <td className={`py-2 font-medium ${getStatusColor(item.status)}`}>
                                            {item.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                    </CardContent>
                </Card>

            </div>
        </div>
    );
};

export default DeliveryListPage;