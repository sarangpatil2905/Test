import Hero from "@/components/Hero";

import {
    Receipt,
    Truck,
    MoveRight,
    FileCog,
    LayoutDashboard,
    BellRing,
    Warehouse,
    Boxes,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen w-full  text-gray-900">

            {/* NAVIGATION BAR */}
            <nav className="w-full bg-white sticky top-0 z-100 p-0 border-b border-gray-100 shadow-xs">
                <div className=" mx-auto flex items-center justify-around p-2">

                    {/* Logo */}
                    <div className="text-[20px] font-semibold tracking-tight flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#6CCFF6]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFD166]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#06D6A0]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#EF476F]"></span>
                        <span className="">StockMaster</span>
                    </div>

                    {/* Nav Items */}
                    <div className="flex items-center gap-8 text-[14px] font-medium text-gray-700">

                        <button className="hover:text-black transition">Features</button>
                        <button className="hover:text-black transition">Pricing</button>

                        <div className="flex items-center gap-1">
                            <button className="hover:text-black transition">Docs</button>
                            <span className="px-2 py-0.5 rounded-full bg-[#E6F7EF] text-[#3CA87C] text-[10px] font-semibold">
                                NEW
                            </span>
                        </div>

                        <button
                            className="hover:text-black transition"
                            onClick={() => navigate("/Auth")}
                        >
                            Login
                        </button>

                        {/* Primary Button */}
                        <button className="px-5 py-2 bg-black text-white rounded-full shadow hover:bg-[#111] transition">
                            Get Started
                        </button>

                        {/* Menu Capsule */}
                        <button className="px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-100 transition flex items-center gap-2">
                            <span className="w-5 h-[2px] bg-gray-700"></span>
                            <span className="w-5 h-[2px] bg-gray-700"></span>
                        </button>
                    </div>
                </div>
            </nav >


            {/* HERO SECTION */}
            < section className="w-full h-screen overflow-hidden" >
                <Hero />
            </section >
            {/* FEATURES SECTION */}
            < section className="w-full py-20 bg-white flex flex-col items-center" >

                {/* Heading */}
                < h2 className="text-4xl font-semibold text-gray-900 mb-3" >
                    Our Features
                </h2 >

                <p className="text-gray-600 max-w-xl text-center mb-14">
                    Explore powerful tools designed to simplify operations and improve warehouse efficiency.
                </p>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 px-8 max-w-6xl">

                    {/* Digital Receipts */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-orange-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-orange-500 flex items-center justify-center shadow">
                                <Receipt size={16} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Digital Receipts</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Store and retrieve receipts instantly with paperless documentation.
                        </p>
                    </div>

                    {/* Smart Deliveries */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-green-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-green-500 flex items-center justify-center shadow">
                                <Truck size={20} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Smart Deliveries</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Track and optimize deliveries with automated real-time updates.
                        </p>
                    </div>

                    {/* Internal Transfers */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-yellow-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-yellow-500 flex items-center justify-center shadow">
                                <MoveRight size={20} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Internal Transfers</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Move items across warehouses with full visibility and accuracy.
                        </p>
                    </div>

                    {/* Stock Adjustments */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-blue-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-blue-500 flex items-center justify-center shadow">
                                <FileCog size={20} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Stock Adjustments</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Correct inventory levels with controlled adjustment workflows.
                        </p>
                    </div>

                    {/* Real-Time Dashboard */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-purple-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-purple-500 flex items-center justify-center shadow">
                                <LayoutDashboard size={20} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Real-time Dashboard</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Get instant insights into stock, orders, and warehouse activity.
                        </p>
                    </div>

                    {/* Low Stock Alerts */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-red-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-red-500 flex items-center justify-center shadow">
                                <BellRing size={20} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Low-Stock Alerts</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Receive automatic alerts when inventory reaches reorder levels.
                        </p>
                    </div>

                    {/* Multi-Warehouse */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-teal-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-teal-500 flex items-center justify-center shadow">
                                <Warehouse size={20} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Multi-Warehouse</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Manage multiple locations with unified control and synced data.
                        </p>
                    </div>

                    {/* Batch & Expiry Tracking */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-indigo-200"></div>
                            <div className="absolute inset-1.5 rounded-full bg-indigo-500 flex items-center justify-center shadow">
                                <Boxes size={20} className="text-white" />
                            </div>
                        </div>
                        <h3 className="mt-4 font-semibold text-gray-900">Batch & Expiry</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Track batch numbers and expiry dates for compliance and safety.
                        </p>
                    </div>

                </div>

                <a className="mt-10 text-blue-600 font-medium cursor-pointer hover:underline">
                    Learn more →
                </a>

            </section >

            {/* FOOTER */}
            < footer className="w-full bg-[#252525] border-t p-8 border-[rgba(255,255,255,0.1)]" >
                <div className="max-w-[1300px] mx-auto px-6  grid grid-cols-4 gap-24 text-sm">

                    {/* Company */}
                    <div>
                        <h4 className="text-[13px] font-semibold text-white uppercase tracking-wide mb-4">
                            Product
                        </h4>
                        <ul className="space-y-2 text-gray-400">
                            <li className="hover:text-white cursor-pointer">Overview</li>
                            <li className="hover:text-white cursor-pointer">Features</li>
                            <li className="hover:text-white cursor-pointer">Pricing</li>
                            <li className="hover:text-white cursor-pointer">Updates</li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="text-[13px] font-semibold text-white uppercase tracking-wide mb-4">
                            Company
                        </h4>
                        <ul className="space-y-2 text-gray-400">
                            <li className="hover:text-white cursor-pointer">About</li>
                            <li className="hover:text-white cursor-pointer">Careers</li>
                            <li className="hover:text-white cursor-pointer">Contact</li>
                        </ul>
                    </div>

                    {/* Shop / Resources */}
                    <div>
                        <h4 className="text-[13px] font-semibold text-white uppercase tracking-wide mb-4">
                            Resources
                        </h4>
                        <ul className="space-y-2 text-gray-400">
                            <li className="hover:text-white cursor-pointer">Documentation</li>
                            <li className="hover:text-white cursor-pointer">API Reference</li>
                            <li className="hover:text-white cursor-pointer">Tutorials</li>
                        </ul>
                    </div>

                    {/* Newsletter Section */}
                    <div>
                        <h4 className="text-[13px] font-semibold text-white uppercase tracking-wide mb-4">
                            Subscribe
                        </h4>

                        <p className="text-gray-400 text-sm mb-4">
                            Subscribe to get updates and release notes.
                        </p>

                        <div className="flex flex-col space-y-3 pb-4">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="w-full bg-[#1e1e1e] border border-[rgba(255,255,255,0.15)] text-white px-4 py-3 rounded-md placeholder-gray-200 focus:outline-none focus:ring-0 "
                            />

                            <button className="bg-white text-black font-medium text-sm py-3 rounded-md hover:opacity-90 transition">
                                Sign Up
                            </button>
                        </div>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div className="border-t border-[rgba(255,255,255,0.1)] pt-4 text-center text-xs text-gray-500">
                    © 2025 StockMaster — Inventory Management System.
                    <span className="ml-2 underline hover:text-white cursor-pointer">Privacy Policy</span> ·
                    <span className="ml-2 underline hover:text-white cursor-pointer">Terms of Service</span>
                </div>
            </footer >




        </div >
    );
}
