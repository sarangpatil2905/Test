import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from 'react-router-dom';

// Mock Data
interface DashboardStats {
    receipt: { toReceive: number; late: number; operations: number };
    delivery: { toDeliver: number; late: number; waiting: number; operations: number };
}

const mockStats: DashboardStats = {
    receipt: { toReceive: 4, late: 1, operations: 6 },
    delivery: { toDeliver: 4, late: 1, waiting: 2, operations: 6 },
};

const Dashboard: React.FC = () => {
    const stats = mockStats;

    const receiptDetails = [
        { label: 'Late', value: stats.receipt.late },
        { label: 'Operations', value: stats.receipt.operations },
    ];

    const deliveryDetails = [
        { label: 'Late', value: stats.delivery.late },
        { label: 'Waiting', value: stats.delivery.waiting },
        { label: 'Operations', value: stats.delivery.operations },
    ];
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-gray-50">

            {/* Navbar */}
            <nav className="w-full bg-white sticky top-0 z-[100] border-b border-gray-100 shadow-xs">
                <div className="mx-auto flex items-center justify-around p-2">

                    <div className="text-[20px] font-semibold tracking-tight flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#6CCFF6]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFD166]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#06D6A0]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#EF476F]"></span>
                        <span>StockMaster</span>
                    </div>

                    <div className="flex items-center gap-8 text-[14px] font-medium text-gray-700">
                        <button className="hover:text-black transition">Operations</button>
                        <button className="hover:text-black transition">Stock</button>
                        <button className="hover:text-black transition">Move History</button>
                        <button className="hover:text-black transition">Settings</button>
                        <button className="px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-100 transition flex items-center gap-2">
                            <span className="w-5 h-[2px] bg-gray-700"></span>
                            <span className="w-5 h-[2px] bg-gray-700"></span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Grid */}
            <main className="grid grid-cols-1 md:grid-cols-2 p-6 gap-6">

                {/* --- Receipt Card --- */}
                <Card className="rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-[15px] font-semibold text-gray-900 flex items-center gap-2">
                            Receipt
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col justify-between flex-grow">
                        <div className="space-y-4">
                            <div className="text-sm text-gray-600 grid grid-cols-2 gap-y-3 gap-x-10">
                                <div>
                                    {/* Big Number */}
                                    <div className="text-4xl font-semibold tracking-tight text-gray-900">
                                        {stats.receipt.toReceive}
                                    </div>
                                    <div className="text-gray-500 text-sm leading-none">
                                        to receive
                                    </div>
                                </div>
                                <div >
                                    <ul className="text-sm text-gray-600 grid gap-y-3">
                                        <li className="flex justify-between">
                                            <span>Late / Overdue</span>
                                            <span className="font-medium text-gray-900">{stats.receipt.late}</span>
                                        </li>

                                        <li className="flex justify-between">
                                            <span>Awaiting QC</span>
                                            <span className="font-medium text-gray-900">2</span> {/* Hardcoded */}
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div className="h-px bg-gray-100 my-2" />

                            {/* Enhanced DB-driven fields */}
                            <ul className="text-sm text-gray-600 grid grid-cols-2 gap-y-3 gap-x-10">

                                <li className="flex justify-between">
                                    <span>Total Product Lines</span>
                                    <span className="font-medium text-gray-900">14</span> {/* Hardcoded */}
                                </li>

                                <li className="flex justify-between">
                                    <span>Vendors Involved</span>
                                    <span className="font-medium text-gray-900">3</span> {/* Hardcoded */}
                                </li>

                                <li className="flex justify-between">
                                    <span>Ops This Week</span>
                                    <span className="font-medium text-gray-900">{stats.receipt.operations}</span>
                                </li>

                                <li className="flex justify-between">
                                    <span>Last Receipt</span>
                                    <span className="font-medium text-gray-900">Feb 18</span> {/* Hardcoded */}
                                </li>

                            </ul>
                        </div>

                        {/* Bottom Button */}
                        <div className="pt-4 mt-4">
                            <Button
                                className="w-full rounded-xl bg-[#252525] text-white py-2.5 text-[14px] hover:bg-[#333] transition"
                                onClick={() => navigate("/receipt")}
                            >
                                View Receipt
                            </Button>

                        </div>
                    </CardContent>
                </Card>

                {/* --- Delivery Card --- */}
                <Card className="rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-[15px] font-semibold text-gray-900 flex items-center gap-2">
                            Delivery
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col justify-between flex-grow">
                        <div className="space-y-4">
                            <div className="text-sm text-gray-600 grid grid-cols-2 gap-y-3 gap-x-10">
                                <div>
                                    {/* Big Number */}
                                    <div className="text-4xl font-semibold tracking-tight text-gray-900">
                                        {stats.delivery.toDeliver}
                                    </div>
                                    <div className="text-gray-500 text-sm leading-none">
                                        to deliver
                                    </div>

                                </div>
                                <div >
                                    <ul className="text-sm text-gray-600 grid gap-y-3">
                                        <li className="flex justify-between">
                                            <span>Late / Overdue</span>
                                            <span className="font-medium text-gray-900">{stats.delivery.late}</span>
                                        </li>

                                        <li className="flex justify-between">
                                            <span>Waiting</span>
                                            <span className="font-medium text-gray-900">{stats.delivery.waiting}</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div className="h-px bg-gray-100 my-2" />

                            {/* Enhanced DB-driven fields */}
                            <ul className="text-sm text-gray-600 grid grid-cols-2 gap-y-3 gap-x-10">


                                <li className="flex justify-between">
                                    <span>Total Product Lines</span>
                                    <span className="font-medium text-gray-900">12</span>
                                </li>

                                <li className="flex justify-between">
                                    <span>Customers Involved</span>
                                    <span className="font-medium text-gray-900">5</span>
                                </li>

                                <li className="flex justify-between">
                                    <span>Ops This Week</span>
                                    <span className="font-medium text-gray-900">{stats.delivery.operations}</span>
                                </li>

                                <li className="flex justify-between">
                                    <span>Last Delivery</span>
                                    <span className="font-medium text-gray-900">Feb 17</span>
                                </li>
                            </ul>

                        </div>

                        {/* Bottom Button */}
                        <div className="pt-4 mt-4">
                            <Button
                                className="w-full rounded-xl bg-[#252525] text-white py-2.5 text-[14px] hover:bg-[#333] transition"
                                onClick={() => navigate("/delivery")}
                            >
                                Create Dispatch Order
                            </Button>
                        </div>
                    </CardContent>
                </Card>

            </main>

            {/* History Timeline */}
            <div className="col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4 px-4">
                <Card className="rounded-2xl shadow-sm border border-gray-200 bg-white hover:shadow-md transition-all">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">History Timeline</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-6">

                        {/* Timeline Item */}
                        {[
                            {
                                status: "done",
                                title: "Receipt Completed • PO-1023",
                                time: "2 hours ago",
                                desc: "Received 12 units of SS Bolt M8 into Main Warehouse",
                            },
                            {
                                status: "waiting",
                                title: "Pending Putaway • Receipt RCP-5541",
                                time: "4 hours ago",
                                desc: "5 cartons scanned but not yet stored",
                            },

                        ].map((item, idx) => (
                            <div key={idx} className="flex items-start gap-4">

                                {/* Status Dot */}
                                <div
                                    className={`
    w-3 h-3 rounded-full mt-1
    ${item.status === "done" ? "bg-[#00CA4E]" : ""}
    ${item.status === "assigned" ? "bg-[#FFBD44]" : ""}
    ${item.status === "waiting" ? "bg-[#FF605C]" : ""}
  `}
                                />
                                {/* Content */}
                                <div className="flex-1">
                                    <div className="font-medium text-gray-900">{item.title}</div>
                                    <div className="text-xs text-gray-500">{item.time}</div>
                                    <div className="text-sm text-gray-600 mt-1">{item.desc}</div>
                                </div>
                            </div>
                        ))}

                    </CardContent>
                </Card>
            </div>

        </div >
    );
};

export default Dashboard;
