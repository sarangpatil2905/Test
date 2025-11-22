import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const LocationPage = () => {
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
                {/* Location Details Card */}
                <Card className="rounded-xl shadow-lg border border-gray-200 bg-white max-w-2xl mx-auto p-6">
                    <CardHeader className="pb-4 border-b border-gray-100">
                        <CardTitle className="text-xl font-semibold text-gray-900">Location</CardTitle>
                    </CardHeader>

                    <CardContent className="pt-6 space-y-5">
                        {/* Name Input */}
                        <div>
                            <label htmlFor="locationName" className="block text-sm font-medium text-gray-700 mb-1">Name:</label>
                            <input
                                type="text"
                                id="locationName"
                                className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800"
                                placeholder="e.g., Aisle 1, Shelf B, Room 3"
                            />
                        </div>

                        {/* Short Code Input */}
                        <div>
                            <label htmlFor="locationShortCode" className="block text-sm font-medium text-gray-700 mb-1">Short Code:</label>
                            <input
                                type="text"
                                id="locationShortCode"
                                className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800"
                                placeholder="e.g., A1B, R3"
                            />
                        </div>

                        {/* Warehouse Selector (mocked as input for now) */}
                        <div>
                            <label htmlFor="assignedWarehouse" className="block text-sm font-medium text-gray-700 mb-1">Warehouse:</label>
                            <input
                                type="text"
                                id="assignedWarehouse"
                                className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800"
                                placeholder="e.g., Main Distribution Hub (WH1)"
                                value="WW" // As per your wireframe example
                                readOnly // Often this would be a dropdown, but wireframe shows fixed
                            />
                        </div>

                        <p className="text-sm text-gray-600 mt-4">
                            This holds the multiple locations of warehouse, rooms etc.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default LocationPage;