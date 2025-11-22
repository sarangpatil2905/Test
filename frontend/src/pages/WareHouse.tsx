import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const WarehousePage = () => {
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

                {/* Warehouse Details Card */}
                <Card className="rounded-xl shadow-lg border border-gray-200 bg-white max-w-2xl mx-auto p-6">
                    <CardHeader className="pb-4 border-b border-gray-100">
                        <CardTitle className="text-xl font-semibold text-gray-900">Warehouse</CardTitle>
                    </CardHeader>

                    <CardContent className="pt-6 space-y-5">
                        {/* Name Input */}
                        <div>
                            <label htmlFor="warehouseName" className="block text-sm font-medium text-gray-700 mb-1">Name:</label>
                            <input
                                type="text"
                                id="warehouseName"
                                className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800"
                                placeholder="e.g., Main Distribution Hub"
                            />
                        </div>

                        {/* Short Code Input */}
                        <div>
                            <label htmlFor="warehouseShortCode" className="block text-sm font-medium text-gray-700 mb-1">Short Code:</label>
                            <input
                                type="text"
                                id="warehouseShortCode"
                                className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800"
                                placeholder="e.g., WH1"
                            />
                        </div>

                        {/* Address Input */}
                        <div>
                            <label htmlFor="warehouseAddress" className="block text-sm font-medium text-gray-700 mb-1">Address:</label>
                            <textarea
                                id="warehouseAddress"
                                rows={3}
                                className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800"
                                placeholder="e.g., 123 Industrial Rd, City, Country"
                            ></textarea>
                        </div>

                        <p className="text-sm text-gray-600 mt-4">
                            This holds the primary details of a physical warehouse.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default WarehousePage;