'use client'
import React, { useState } from 'react'
import { Home, CreditCard, DollarSign, Plus, UserCog, Coins, FileText, Users, Link, BarChart3, MoreHorizontal } from 'lucide-react'
import { UserButton } from '@clerk/nextjs';
import { DashIcon } from '@radix-ui/react-icons';

export default function BottomNavigation(){
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    const mainItems = [
        { name: 'Overview', icon: Home, url: '/Dashboards/Member' },
        { name: 'My Loans', icon: CreditCard, url: '/Dashboards/Member/Loans' },
        { name: 'Payments', icon: DollarSign, url: '/Dashboards/Member/Payments' },
        { name: 'Apply for Loan', icon: Plus, url: '/Dashboards/Member/Apply' },
    ];

    const dropdownItems = [
        { name: 'Profile', icon: UserCog, url: '/Dashboards/Member/Profile' },
        { name: 'Contributions', icon: Coins, url: '/Dashboards/Member/Contributions' },
        { name: 'Kyc', icon: FileText, url: '/Dashboards/Member/Kyc' },
        { name: 'Dependents', icon: Users, url: '/Dashboards/Member/Dependents' },
        { name: 'Linked Accounts', icon: Link, url: '/Dashboards/Member/Accounts' },
        { name: 'Credit Rating', icon: BarChart3, url: '/Dashboards/Member/Rating' },
        { name: 'Swicth to Admin', icon: DashIcon, url: '/Dashboards/Admin' },
    ];

    return(
        <>
            {isDropdownOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-[55]" 
                    onClick={() => setIsDropdownOpen(false)}
                />
            )}
            <div className="fixed bottom-0 left-0 z-[60] grid w-full h-16 grid-cols-1 px-8 bg-white border-t border-gray-200 md:grid-cols-3 dark:bg-gray-700 dark:border-gray-600">
                <div className="items-center justify-center hidden text-gray-500 dark:text-gray-400 me-auto md:flex">
                    <svg
                        className="w-3 h-3 me-2"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path d="M10 0a10 10 0 1 0 10 10A10.011 10.011 0 0 0 10 0Zm3.982 13.982a1 1 0 0 1-1.414 0l-3.274-3.274A1.012 1.012 0 0 1 9 10V6a1 1 0 0 1 2 0v3.586l2.982 2.982a1 1 0 0 1 0 1.414Z"/>
                    </svg>
                   
                </div>
                <div className="flex items-center justify-center mx-auto gap-2">
               
              
               
                    {mainItems.map((item, index) => (
                        <div key={index} className="relative group">
                            <a
                                href={item.url}
                                className="p-2.5 group bg-gray-100 rounded-full hover:bg-gray-200 me-4 focus:outline-none focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-800 dark:bg-gray-600 dark:hover:bg-gray-800 inline-block"
                            >
                                <item.icon
                                    className="w-4 h-4 text-gray-500 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">{item.name}</span>
                            </a>
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block">
                                <div className="bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {item.name}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div className="relative">
                        <button
                            id="moreOptionsDropdownButton"
                            onClick={toggleDropdown}
                            type="button"
                            className="p-2.5 bg-gray-100 rounded-full hover:bg-gray-200 focus:outline-none focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-800 dark:bg-gray-600 dark:hover:bg-gray-800"
                        >
                            <MoreHorizontal
                                className="w-4 h-4 text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                                aria-hidden="true"
                            />
                            <span className="sr-only">Show options</span>
                        </button>
                        {isDropdownOpen && (
                            <div
                                id="moreOptionsDropdown"
                                className="fixed bottom-[4.5rem] right-8 bg-white divide-y divide-gray-100 rounded-lg shadow-lg w-44 dark:bg-gray-700 dark:divide-gray-600 z-[70]"
                            >
                                <ul
                                    className="py-2 text-sm text-gray-700 dark:text-gray-200"
                                    aria-labelledby="moreOptionsDropdownButton"
                                >
                                    {dropdownItems.map((item, index) => (
                                        <li key={index}>
                                            <a
                                                href={item.url}
                                                className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                                                onClick={() => setIsDropdownOpen(false)}
                                            >
                                                <item.icon className="w-4 h-4 mr-2" />
                                                {item.name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
                <div className="items-center justify-center hidden ms-auto md:flex">
                    {dropdownItems.slice(0, 3).map((item, index) => (
                        <div key={index} className="relative group">
                            
                            <a
                                href={item.url}
                                className="p-2.5 group rounded-full hover:bg-gray-100 me-1 focus:outline-none focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-600 dark:hover:bg-gray-600 inline-block"
                            >
                                <item.icon
                                    className="w-4 h-4 text-gray-500 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">{item.name}</span>
                            </a>
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block">
                                <div className="bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {item.name}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    )
}

