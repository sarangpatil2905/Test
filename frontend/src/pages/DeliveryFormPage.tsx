import React from "react";
import { ChevronRight, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

// 📦 Updated Mock Data structure to match the provided rich schema
const deliveryData = {
    // Adapted from receipt_header to reflect an Outbound Delivery
    delivery_header: {
        reference: "WH/OUT/0001", // Delivery Reference
        customer_name: "Azure Interior", // Contact name from the previous list
        customer_id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
        customer_order_ref: "CUST-ORDER-8842",
        schedule_date: "2025-11-28", // The scheduled date for the delivery
        source_warehouse_id: "550e8400-e29b-41d4-a716-446655440000",
        destination_address: "123 Main St, Customer City, 90210",
        responsible: "John Doe",
        operation_type: "Customer Delivery",
    },
    line_items: [
        {
            sku: "CW-10MM-R",
            product_name: "Copper Wire 10mm (Red)",
            quantity_requested: 500,
            quantity_delivered: 0,
            uom: "meters",
            is_in_stock: false, // Set to false to show the red alert (like DESK001)
            batch_info: {
                lot_number: "LOT-CU-9988",
                expiry_date: "2030-01-01",
            },
        },
        {
            sku: "SFTY-GLV-L",
            product_name: "Heavy Duty Safety Gloves (L)",
            quantity_requested: 50,
            quantity_delivered: 50,
            uom: "pairs",
            is_in_stock: true,
            batch_info: null,
        },
    ],
    meta: {
        status: "Draft",
        created_by_user_id: "d4e5f6a7-b8c9-0123-4567-890123def345",
        notes: "Requires picking from Aisle 3. Copper wire qty is insufficient.",
    },
};

const DeliveryFormPage = () => {

    // 💡 Helper function to map the status to its style (Draft, Waiting, Ready, Done)
    const renderStatus = (currentStatus: string) => {
        const statuses = ["Draft", "Waiting", "Ready", "Done"];
        return (
            <div className="flex items-center gap-1 text-sm font-medium">
                {statuses.map((status, index) => (
                    <React.Fragment key={status}>
                        <span
                            className={`px-3 py-1 rounded-full transition-colors 
                                ${currentStatus === status
                                    ? "bg-blue-500 text-white" // Active
                                    : "bg-gray-100 text-gray-500" // Inactive
                                }`}
                        >
                            {status}
                        </span>
                        {index < statuses.length - 1 && (
                            <ChevronRight size={14} className="text-gray-400" />
                        )}
                    </React.Fragment>
                ))}
            </div>
        );
    };

    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Navbar - Consistent Structure */}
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
            <div className="p-6 space-y-6">

                {/* Header Row: Title, Buttons, and Status Bar */}
                {/* Left Side: Title and Action Buttons */}

                {/* Action Buttons */}
                <div className="flex gap-2 ml-4">
                    <Button className="bg-[#06D6A0] text-white px-4 py-1.5 rounded-xl text-sm hover:bg-[#0ecf96] transition">
                        Validate
                    </Button>
                    <Button className="bg-gray-200 text-gray-800 px-4 py-1.5 rounded-xl text-sm hover:bg-gray-300 transition">
                        Print
                    </Button>
                    <Button className="bg-red-100 text-red-600 px-4 py-1.5 rounded-xl text-sm hover:bg-red-200 transition">
                        Cancel
                    </Button>
                </div>



                {/* Main Form Content */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">

                    {/* Reference and Header Fields */}
                    <div className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">
                        {deliveryData.delivery_header.reference}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Column 1 */}
                        <div className="space-y-4">
                            <div className="flex flex-col">
                                <label className="text-gray-500 text-sm mb-1">Customer/Delivery Address</label>
                                <input
                                    type="text"
                                    defaultValue={deliveryData.delivery_header.destination_address}
                                    className="w-full p-2 border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300 transition"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-gray-500 text-sm mb-1">Responsible</label>
                                <input
                                    type="text"
                                    defaultValue={deliveryData.delivery_header.responsible}
                                    className="w-full p-2 border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300 transition"
                                />
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-4">
                            <div className="flex flex-col">
                                <label className="text-gray-500 text-sm mb-1">Schedule Date</label>
                                <input
                                    type="date"
                                    defaultValue={deliveryData.delivery_header.schedule_date}
                                    className="w-full p-2 border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300 transition"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-gray-500 text-sm mb-1">Operation Type</label>
                                <select
                                    defaultValue={deliveryData.delivery_header.operation_type}
                                    className="w-full p-2 border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300 transition appearance-none cursor-pointer"
                                    style={{
                                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' class='lucide lucide-chevron-down'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                                        backgroundRepeat: 'no-repeat',
                                        backgroundPosition: 'right 0.5rem center',
                                        backgroundSize: '1em',
                                        paddingRight: '2.5rem'
                                    }}
                                >
                                    <option>Customer Delivery</option>
                                    <option>Internal Transfer</option>
                                    <option>Wholesale Shipment</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>


                {/* Products Table Card */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Products</h3>
                    <div className="overflow-x-auto border border-gray-200 rounded-lg">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50 border-b">
                                <tr className="text-gray-700 font-medium">
                                    <th className="p-3 text-left">SKU</th>
                                    <th className="p-3 text-left">Product</th>
                                    <th className="p-3 text-left">UoM</th>
                                    <th className="p-3 text-left w-24">Requested Qty</th>
                                    <th className="p-3 text-left w-24">Delivery Qty</th>
                                    <th className="p-3 text-left">Lot/Batch</th>
                                </tr>
                            </thead>
                            <tbody>
                                {deliveryData.line_items.map((item, index) => (
                                    <tr
                                        key={index}
                                        className={`hover:bg-gray-50 transition 
                                            ${!item.is_in_stock ? "bg-red-50/50 border-l-4 border-red-500" : "border-l-4 border-transparent"}`
                                        }
                                    >
                                        <td className="p-3 border-b text-gray-700">{item.sku}</td>
                                        <td className="p-3 border-b text-gray-900 font-medium  items-center gap-2">
                                            {item.product_name}
                                        </td>
                                        <td className="p-3 border-b text-gray-700">{item.uom}</td>
                                        <td className="p-3 border-b font-medium text-gray-900">{item.quantity_requested}</td>
                                        <td className="p-3 border-b">
                                            <input
                                                type="number"
                                                defaultValue={item.quantity_delivered}
                                                className={`w-full p-1 border rounded-md text-gray-700 focus:outline-none focus:ring-1 
                                                    ${!item.is_in_stock ? "border-red-300 bg-red-100 focus:ring-red-100" : "border-gray-200 bg-white focus:ring-blue-100"}`}
                                            />
                                        </td>
                                        <td className="p-3 border-b text-gray-600">
                                            {item.batch_info?.lot_number || "N/A"}
                                        </td>
                                    </tr>
                                ))}
                                {/* Row for adding new product */}
                                <tr className="bg-white hover:bg-gray-50 transition">
                                    <td colSpan={6} className="p-3 border-b text-blue-600 cursor-pointer font-medium">
                                        Add New product...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* NOTES CARD */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <label className="text-gray-500 text-sm mb-1 block">Notes</label>
                    <textarea
                        defaultValue={deliveryData.meta.notes}
                        className="w-full p-2 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300 transition"
                        placeholder="Enter notes here..."
                        rows={3}
                    />
                </div>
            </div>
        </div>
    );
};

export default DeliveryFormPage;