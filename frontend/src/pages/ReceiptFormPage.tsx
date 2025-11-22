import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
export default function ReceiptFormPage() {
    const data = {
        receipt_header: {
            vendor_name: "Azure Interior",
            vendor_id: "uuid-123",
            invoice_reference: "INV-8891",
            receipt_date: "2025-02-10",
            target_warehouse_id: "wh-001",
            default_location_id: "loc-7788"
        },
        line_items: [
            {
                sku: "DESK001",
                product_name: "Wooden Desk",
                product_id: "prod-1122",
                quantity: 6,
                uom: "Units",
                unit_price: 1200,
                currency: "INR",
                category_name: "Furniture",
                batch_info: {
                    lot_number: "LOT-5566",
                    expiry_date: "2026-10-12"
                }
            }
        ],
        meta: {
            created_by_user_id: "user-7788",
            notes: "Generated from uploaded receipt"
        }
    };
    const navigate = useNavigate();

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

            <div className="w-full min-h-screen p-8 bg-gray-50 space-y-8">
                {/* ACTION BUTTONS */}
                <div className="flex flex-wrap gap-3">
                    <Button
                        className="bg-[#06D6A0] text-white px-4 py-2 rounded-xl text-sm hover:bg-[#0ecf96] transition"
                    >
                        Validate
                    </Button>

                    {/* Print (Neutral) */}
                    <Button
                        className="bg-gray-200 text-gray-800 px-4 py-2 rounded-xl text-sm hover:bg-gray-300 transition"
                    >
                        Print
                    </Button>

                    {/* Cancel (Destructive) */}
                    <Button
                        className="bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm hover:bg-red-200 transition"
                    >
                        Cancel
                    </Button>
                </div>

                {/* RECEIPT DETAILS CARD */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900">Receipt Details</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                            { label: "Vendor Name", value: data.receipt_header.vendor_name },
                            { label: "Invoice Reference", value: data.receipt_header.invoice_reference },
                            { label: "Receipt Date", value: data.receipt_header.receipt_date, type: "date" },
                            { label: "Target Warehouse", value: data.receipt_header.target_warehouse_id },
                            { label: "Default Location", value: data.receipt_header.default_location_id },
                            { label: "Vendor ID", value: data.receipt_header.vendor_id }
                        ].map((item, index) => (
                            <div key={index} className="flex flex-col">
                                <label className="text-gray-500 text-sm mb-1">{item.label}</label>
                                <input
                                    type={item.type || "text"}
                                    defaultValue={item.value}
                                    className="w-full p-2 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300 transition"
                                    placeholder={`Enter ${item.label}`}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* PRODUCT TABLE CARD */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-2">
                    <h2 className="text-lg font-semibold text-gray-900">Products</h2>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm border-collapse">
                            <thead className="bg-gray-50">
                                <tr className="text-gray-700 font-medium">
                                    {[
                                        "SKU", "Product Name", "Qty", "UoM", "Unit Price",
                                        "Currency", "Category", "Lot Number", "Expiry"
                                    ].map((h, i) => (
                                        <th key={i} className="px-2 py-2 text-left border-b border-gray-200">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data.line_items.map((item, index) => (
                                    <tr key={index} className="odd:bg-white even:bg-gray-50 hover:bg-gray-100 transition">
                                        <td className="px-2 py-2 border-b">{item.sku}</td>
                                        <td className="px-2 py-2 border-b">{item.product_name}</td>
                                        <td className="px-2 py-2 border-b">{item.quantity}</td>
                                        <td className="px-2 py-2 border-b">{item.uom}</td>
                                        <td className="px-2 py-2 border-b">{item.unit_price}</td>
                                        <td className="px-2 py-2 border-b">{item.currency}</td>
                                        <td className="px-2 py-2 border-b">{item.category_name}</td>
                                        <td className="px-2 py-2 border-b">{item.batch_info?.lot_number || "-"}</td>
                                        <td className="px-2 py-2 border-b">{item.batch_info?.expiry_date || "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* NOTES CARD */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <label className="text-gray-500 text-sm mb-1 block">Notes</label>
                    <textarea
                        defaultValue={data.meta.notes}
                        className="w-full p-2 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300 transition"
                        placeholder="Enter notes here..."
                    />
                </div>
            </div>
        </div>
    );
}
