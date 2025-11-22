import React, { useRef } from "react";
import { Search, List, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

interface Receipt {
    reference: string;
    from: string;
    to: string;
    contact: string;
    scheduleDate: string;
    status: string;
}

const mockReceipts: Receipt[] = [
    {
        reference: "WH/IN/0001",
        from: "vendor",
        to: "WH/Stock1",
        contact: "Azure Interior",
        scheduleDate: "—",
        status: "Ready",
    },
    {
        reference: "WH/IN/0002",
        from: "vendor",
        to: "WH/Stock1",
        contact: "Azure Interior",
        scheduleDate: "—",
        status: "Ready",
    },
];


const ReceiptsListPage = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click(); // trigger hidden input
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            // Optional: you can store the file in state or context if needed
            // For now, we just navigate after selection
            navigate("/receiptform");
        }
    };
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

                <Card className="rounded-2xl shadow-sm border border-gray-200 bg-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div className="flex items-center gap-4">
                            <Button className="bg-[#252525] text-white px-4 py-1.5 rounded-xl text-sm hover:bg-[#333]">
                                NEW
                            </Button>
                            <CardTitle className="text-[17px] font-semibold text-gray-900">
                                Receipts
                            </CardTitle>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                                <Search size={18} />
                            </button>
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                                <List size={18} />
                            </button>
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                                <LayoutGrid size={18} />
                            </button>

                            {/* Upload Receipt */}
                            <Button
                                className="bg-[#06D6A0] text-white px-4 py-2 rounded-xl text-sm hover:bg-[#0ecf96]"
                                onClick={handleUploadClick}
                            >
                                Upload Receipt
                            </Button>

                            {/* Hidden file input */}
                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                style={{ display: "none" }}
                                onChange={handleFileChange}
                            />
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
                                {mockReceipts.map((item, idx) => (
                                    <tr
                                        key={idx}
                                        className="border-b border-gray-100 hover:bg-gray-50"
                                    >
                                        <td className="py-2">{item.reference}</td>
                                        <td className="py-2">{item.from}</td>
                                        <td className="py-2">{item.to}</td>
                                        <td className="py-2 text-[#377dff]">{item.contact}</td>
                                        <td className="py-2">{item.scheduleDate}</td>
                                        <td className="py-2">{item.status}</td>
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

export default ReceiptsListPage;
