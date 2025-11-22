import React from "react";
import { Search, List, LayoutGrid } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

interface Delivery {
    reference: string;
    from: string;
    to: string;
    contact: string;
    scheduleDate: string;
    status: string;
}

const mockDeliveries: Delivery[] = [
    {
        reference: "WH/OUT/0001",
        from: "WH/Stock1",
        to: "vendor",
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

    return (
        <div className="min-h-screen bg-white text-[#cc0000] font-['Inter']">

            {/* Navigation */}
            <nav className="w-full border-b border-[#cc0000] p-4 flex items-center justify-between text-sm">
                <div className="flex gap-6">
                    <button className="hover:opacity-70">Dashboard</button>
                    <button className="hover:opacity-70">Operations</button>
                    <button className="hover:opacity-70">Products</button>
                    <button className="hover:opacity-70">Move History</button>
                    <button className="hover:opacity-70">Settings</button>
                </div>

                <button className="p-2 border border-[#cc0000] rounded-md hover:bg-red-50">A</button>
            </nav>

            {/* Main */}
            <div className="p-6 flex justify-center">
                <Card className="w-[90%] border-2 border-[#cc0000] rounded-3xl bg-white shadow-none">

                    <CardHeader className="flex flex-row items-center justify-between border-b border-[#cc0000] pb-4">
                        <div className="flex items-center gap-4">
                            <button className="px-4 py-1 border border-[#cc0000] rounded-lg bg-white hover:bg-red-50 text-sm">
                                NEW
                            </button>

                            <CardTitle className="text-lg font-semibold text-[#cc0000]">
                                Delivery
                            </CardTitle>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className="p-2 border border-[#cc0000] rounded-md hover:bg-red-50">
                                <Search size={16} />
                            </button>
                            <button className="p-2 border border-[#cc0000] rounded-md hover:bg-red-50">
                                <List size={16} />
                            </button>
                            <button className="p-2 border border-[#cc0000] rounded-md hover:bg-red-50">
                                <LayoutGrid size={16} />
                            </button>
                        </div>
                    </CardHeader>

                    {/* Table */}
                    <CardContent className="pt-4">
                        <table className="w-full text-sm text-[#cc0000]">
                            <thead>
                                <tr className="border-b border-[#cc0000] font-semibold">
                                    <th className="text-left py-2">Reference</th>
                                    <th className="text-left py-2">From</th>
                                    <th className="text-left py-2">To</th>
                                    <th className="text-left py-2">Contact</th>
                                    <th className="text-left py-2">Schedule date</th>
                                    <th className="text-left py-2">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {mockDeliveries.map((item, idx) => (
                                    <tr key={idx} className="border-b border-[#cc0000] hover:bg-red-50">
                                        <td className="py-2 underline cursor-pointer" onClick={() => navigate("/delivery/" + item.reference)}>
                                            {item.reference}
                                        </td>
                                        <td className="py-2">{item.from}</td>
                                        <td className="py-2">{item.to}</td>
                                        <td className="py-2 underline cursor-pointer">{item.contact}</td>
                                        <td className="py-2">{item.scheduleDate}</td>
                                        <td className="py-2">{item.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="text-center text-sm mt-4 opacity-80">Populate all delivery orders</div>
                    </CardContent>

                </Card>
            </div>

        </div>
    );
};

export default DeliveryListPage;
