import React, { useState, useEffect } from "react";
import { FiUsers, FiFileText, FiDollarSign, FiDroplet, FiUser, FiSun, FiMoon } from "react-icons/fi";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";


const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("dashboard");
    const [darkMode, setDarkMode] = useState(false);
    const [customers, setCustomers] = useState([]);
    const [bills, setBills] = useState([]);
    const [payments, setPayments] = useState([]);
    const [customerName, setCustomerName] = useState("");
    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentDate, setPaymentDate] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [showCustomerForm, setShowCustomerForm] = useState(false);
    const [currentPageCustomers, setCurrentPageCustomers] = useState(1);
    const [currentPageBills, setCurrentPageBills] = useState(1);
    const itemsPerPage = 10; // Number of items to display per page
    const [adminData, setAdminData] = useState(null);
    const [newCustomer, setNewCustomer] = useState({
        accountnumber: "",
        full_name: "",
        house_number: "",
        contact: "",
        debt: 0,
        password: "",
        email: "",
    });
    const [showBillForm, setShowBillForm] = useState(false);
    const [newBill, setNewBill] = useState({
        customerId: "",
        customerName: "",
        dueDate: "",
        amount: 0,
        status: "unpaid",
    });
    const [stats, setStats] = useState({
        totalCustomers: 0,
        pendingBills: 0,
        totalPayments: 0,
        waterConsumption: 0,
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [error, setError] = useState(null);
    const [searchQueryCustomers, setSearchQueryCustomers] = useState("");
    const [searchQueryBills, setSearchQueryBills] = useState("");
    const [reportType, setReportType] = useState("customer");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [reportData, setReportData] = useState([]);
    const [paymentType, setPaymentType] = useState("account");
    const [selectedBill, setSelectedBill] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [currentCustomer, setCurrentCustomer] = useState(null);
    const [currentBill, setCurrentBill] = useState(null);
    const [monthlyRevenue, setMonthlyRevenue] = useState(0);

    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    if (!token) {
        alert("You are not logged in. Please log in to continue.");
        navigate("/login");
        return;
    }
    
    
    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
        localStorage.setItem("darkMode", !darkMode);
    };

    useEffect(() => {
        const savedDarkMode = localStorage.getItem("darkMode") === "true";
        setDarkMode(savedDarkMode);
    }, []);

    // Fetch data on component mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
    
                const fetchAllData = async (url) => {
                    let results = [];
                    let nextUrl = url;
                
                    while (nextUrl) {
                        try {
                            const response = await fetch(nextUrl, {
                                headers: {
                                    'Authorization': `Bearer ${token}`,
                                },
                            });
                
                            if (!response.ok) {
                                const errorData = await response.json();
                                throw new Error(`Error: ${errorData.message || 'Failed to fetch data'}`);
                            }
                
                            const data = await response.json();
                            results = results.concat(data.results);
                            nextUrl = data.next;
                        } catch (error) {
                            console.error("Fetch error:", error);
                            setError("Failed to fetch data. Please try again later.");
                            break; // Exit the loop on error
                        }
                    }
                
                    return results;
                };
                
    
                const customersResponse = await fetchAllData('http://localhost:8000/api/customers/');
                const billsResponse = await fetchAllData('http://localhost:8000/api/bills/');
                const paymentsResponse = await fetchAllData('http://localhost:8000/api/payments/');
    
                console.log("Customers Response:", customersResponse);
                console.log("Bills Response:", billsResponse);
                console.log("Payments Response:", paymentsResponse);
    
                // Set the state with all results
                setCustomers(customersResponse);
                setBills(billsResponse);
                setPayments(paymentsResponse);
                updateStats(customersResponse, billsResponse, paymentsResponse);
    
            } catch (error) {
                console.error("Error fetching data:", error);
                setError("Failed to fetch data. Please try again later.");
            } finally {
                setLoading(false);
            }
        };
    
        fetchData();
    }, [token]);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const response = await fetch('http://localhost:8000/api/admin/profile/', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });
        
                if (!response.ok) {
                    throw new Error("Failed to fetch admin data");
                }
        
                const data = await response.json();
                setAdminData(data); // Set the admin data
            } catch (error) {
                console.error("Error fetching admin data:", error);
                alert("Failed to fetch admin data. Please try again.");
            }
        };
        

        if (activeSection === "admin-profile") {
            fetchAdminData(); // Fetch admin data when the section is active
        }
    }, [activeSection, token]);

    const updateStats = (customers, bills, payments) => {
        const totalCustomers = customers.length;
        const pendingBills = bills.filter(bill => bill.status === "unpaid").length;
        const totalPayments = payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
        const waterConsumption = bills.reduce((sum, bill) => sum + parseFloat(bill.amount), 0);

        setStats({
            totalCustomers,
            pendingBills,
            totalPayments,
            waterConsumption,
        });
    };

    const filterItems = (items, searchQuery, fields) => {
        if (!searchQuery) return items;

        const lowerCaseQuery = searchQuery.toLowerCase();

        return items.filter(item => {
            return fields.some(field => {
                const value = item[field] || "";
                return value.toLowerCase().includes(lowerCaseQuery);
            });
        });
    };

    const filteredCustomers = filterItems(customers, searchQueryCustomers, ['full_name', 'accountnumber', 'contact']);
    const filteredBills = filterItems(bills, searchQueryBills, ['accountnumber', 'dueDate', 'amount']);

    const handleAddCustomer = async () => {
        if (
            !newCustomer.full_name.trim() ||
            !newCustomer.house_number.trim() ||
            !newCustomer.contact.trim() ||
            newCustomer.debt === "" ||
            !newCustomer.password.trim() ||
            !newCustomer.email.trim() // Check for email
        ) {
            alert("Please fill out all fields.");
            return;
        }
    
        try {
            const newCustomerData = {
                full_name: newCustomer.full_name,
                house_number: newCustomer.house_number,
                contact: newCustomer.contact,
                debt: newCustomer.debt,
                password: newCustomer.password,
                email: newCustomer.email,
                username: newCustomer.full_name.replace(/\s+/g, '').toLowerCase(),
            };
    
            const response = await fetch('http://localhost:8000/api/customers/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(newCustomerData),
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                console.error("Error adding customer:", errorData);
                alert(`Failed to add customer: ${errorData.error || "Unknown error"}`);
                return;
            }
    
            const data = await response.json();
            setCustomers([...customers, data]);
            setRecentActivities((prev) => [...prev, `Added customer: ${newCustomer.full_name}`]);
            setNewCustomer({
                accountnumber: "",
                full_name: "",
                house_number: "",
                contact: "",
                debt: 0,
                password: "",
                email: "",
            });
            setShowCustomerForm(false);
        } catch (error) {
            console.error("Error adding customer:", error);
            alert("Failed to add customer. Please try again.");
        }
    };

    const handleAddBill = async () => { 
        if (!newBill.customerId || !newBill.dueDate || newBill.amount === "") {
            alert("Please fill out all fields.");
            return;
        }
    
        const selectedCustomer = customers.find(c => c.accountnumber === newBill.customerId.trim());
        if (!selectedCustomer) {
            alert("Selected customer not found.");
            return;
        }
    
        try {
            const newBillData = {
                customer: newBill.customerId,
                amount: parseFloat(newBill.amount), 
                due_date: newBill.dueDate, 
                status: "Unpaid", 
            };
    
            const response = await fetch('http://localhost:8000/api/bills/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(newBillData),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                alert(`Failed to add bill: ${errorData.customer ? errorData.customer.join(", ") : "Unknown error"}`);
                return;
            }
    
            const data = await response.json();
            setBills([...bills, data]);
            setRecentActivities((prev) => [...prev, `Added bill for customer: ${newBill.customerId}`]);
            
            // Update customer's debt
            const updatedCustomers = customers.map(customer => {
                if (customer.accountnumber === newBill.customerId) {
                    return { ...customer, debt: customer.debt + parseFloat(newBill.amount) };
                }
                return customer;
            });
            setCustomers(updatedCustomers);
    
            setNewBill({ customerId: "", dueDate: "", amount: 0 });
            setShowBillForm(false);
            updateStats(updatedCustomers, [...bills, data], payments);
        } catch (error) {
            alert("Failed to add bill. Please try again.");
        }
    };
    
    
    const handleDeleteBill = async (billId) => {
        const billToDelete = bills.find(bill => bill.id === billId);
        if (!billToDelete) {
            alert("Bill not found.");
            return;
        }
    
        try {
            const response = await fetch(`http://localhost:8000/api/bills/${billId}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`, // Fixed string interpolation
                },
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                console.error("Error deleting bill:", errorData);
                alert("Failed to delete bill. Please try again.");
                return;
            }
    
            const updatedBills = bills.filter((bill) => bill.id !== billId);
            setBills(updatedBills);
            setRecentActivities((prev) => [
                ...prev,
                `Deleted bill with ID: ${billId}`,
            ]);
    
            // Update customer's debt
            const updatedCustomers = customers.map(customer => {
                if (customer.accountnumber === billToDelete.customer) {
                    return { ...customer, debt: customer.debt - parseFloat(billToDelete.amount) };
                }
                return customer;
            });
            setCustomers(updatedCustomers);
    
            updateStats(updatedCustomers, updatedBills, payments);
        } catch (error) {
            alert("Failed to delete bill. Please try again.");
        }
    };
    
    const handleEditBill = (bill) => {
        setCurrentBill(bill);
        setIsEditing(true);
    };

    const handleEditCustomer = (customer) => {
        setCurrentCustomer(customer);
        setIsEditing(true);
    };

    const handleUpdateBill = async () => {
        if (!! currentBill.dueDate || currentBill.amount === "" || !currentBill.status) {
            alert("Please fill out all fields.");
            return;
        }
    
        try {
            const updatedBillData = {
                due_date: currentBill.dueDate,
                amount: parseFloat(currentBill.amount),
                status: currentBill.status,
            };
    
            const response = await fetch(`http://localhost:8000/api/bills/${currentBill.id}/`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(updatedBillData),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to update bill");
            }
    
            const updatedBill = await response.json(); // Awaiting the response to get the updated bill
    
            const updatedBills = bills.map((bill) =>
                bill.id === currentBill.id ? updatedBill : bill
            );
    
            setBills(updatedBills);
            setRecentActivities((prev) => [
                ...prev,
                `Updated bill for account: ${currentBill.customerId}`,
            ]);
            setIsEditing(false);
            setCurrentBill(null);
            updateStats(customers, updatedBills, payments);
        } catch (error) {
            console.error("Error updating bill:", error);
            alert("Failed to update bill. Please try again.");
        }
    };

    const handlePaymentForBill = async (selectedBillId) => {
        const selectedBillData = bills.find(bill => bill.id === selectedBillId);
        if (!selectedBillData) {
            alert("Selected bill not found.");
            return;
        }
    
        // Call the delete function directly
        await handleDeleteBill(selectedBillId); 
    
        // Reset form fields
        setPaymentDate("");
        setPaymentMethod("cash");
        setSelectedBill("");
    
        alert("Payment for specific bill successfull, and the selected Bill deleted successfully!");
    };    
    
    const handleSubmit = async (e) => {
        e.preventDefault();
    
        if (paymentType === "account" && (!customerName || !paymentAmount || !paymentDate || !paymentMethod)) {
            alert("Please fill out all fields for account payment.");
            return;
        }
    
        if (paymentType === "bill" && !selectedBill) {
            alert("Please select a bill to pay.");
            return;
        }
    
        if (paymentType === "bill") {
            const selectedBillId = Number(selectedBill); // Ensure it's a number
            await handlePaymentForBill(selectedBillId);
        } else {
            // Handle account payment logic here if needed
            const paymentData = {
                date: paymentDate,
                method: paymentMethod,
                customerName: customerName,
                amount: parseFloat(paymentAmount),
            };
    
            try {
                const response = await fetch('http://localhost:8000/api/payments/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    body: JSON.stringify(paymentData),
                });
    
                if (!response.ok) {
                    const errorData = await response.json();
                    console.error("Error submitting payment:", errorData);
                    alert("Failed to submit payment. Please try again.");
                    return;
                }
                // Reset form fields
                setCustomerName("");
                setPaymentAmount("");
                setPaymentDate("");
                setPaymentMethod("cash");
                setSelectedBill("");
    
                alert("Payment submitted successfully!");
            } catch (error) {
                console.error("Error submitting payment:", error);
                alert("Failed to submit payment. Please try again.");
            }
        }
    };    

    const handleUpdateCustomer = async () => {
        if (!currentCustomer.full_name.trim() || !currentCustomer.house_number.trim() || !currentCustomer.contact.trim() || currentCustomer.debt === "") {
            alert("Please fill out all fields.");
            return;
        }
    
        try {
            const updatedCustomerData = {
                ...currentCustomer,
            };
    
            const response = await fetch(`http://localhost:8000/api/customers/${currentCustomer.accountnumber}/`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(updatedCustomerData),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to update customer");
            }
    
            const updatedCustomer = await response.json();
    
            const updatedCustomers = customers.map((cust) =>
                cust.accountnumber === currentCustomer.accountnumber ? updatedCustomer : cust
            );
    
            setCustomers(updatedCustomers);
            setRecentActivities((prev) => [
                ...prev,
                `Updated customer: ${currentCustomer.full_name}`,
            ]);
            setIsEditing(false);
            setCurrentCustomer(null);
            updateStats(updatedCustomers, bills, payments);
        } catch (error) {
            console.error("Error updating customer:", error);
            alert("Failed to update customer. Please try again.");
        }
    };
    

    const handleDeleteCustomer = async (accountnumber) => {
        if (window.confirm("Are you sure you want to delete this customer?")) {
            try {
                const response = await fetch(`http://localhost:8000/api/customers/${accountnumber}/`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`, // Ensure you have the token for authentication
                    },
                });
    
                if (!response.ok) {
                    const errorData = await response.json();
                    console.error("Error deleting customer:", errorData);
                    alert(`Failed to delete customer: ${errorData.error || "Unknown error"}`);
                    return;
                }
    
                // Update the state to remove the deleted customer
                setCustomers(customers.filter(customer => customer.accountnumber !== accountnumber));
                alert("Customer deleted successfully!");
            } catch (error) {
                console.error("Error deleting customer:", error);
                alert("Failed to delete customer . Please try again.");
            }
        }
    };

    const generateReport = async () => {
        if (!startDate || !endDate) {
            alert("Please select both start and end dates.");
            return;
        }
    
        try {
            const response = await fetch(`http://localhost:8000/api/reports/${reportType}/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ startDate, endDate }),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to generate report");
            }
            
            const data = await response.json();
            setReportData(data.results); // Assuming the response has a `results` property
        } catch (error) {
            console.error("Error generating report:", error);
            alert("Failed to generate report. Please try again.");
        }
    };
    
    const handleLogout = () => {
        localStorage.removeItem('access_token');
        navigate("/login");
    };

    const fetchMonthlyRevenue = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/revenue/monthly/', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            const data = await response.json();
            setMonthlyRevenue(data.monthlyRevenue); // Assuming the response has a `monthlyRevenue` property
        } catch (error) {
            console.error("Error fetching monthly revenue:", error);
        }
    };

    const fetchRecentActivities = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/admin/recent-activities/', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            const data = await response.json();
            setRecentActivities(data.activities); // Assuming the response has an `activities` property
        } catch (error) {
            console.error("Error fetching recent activities:", error);
        }
    };

    // Calculate paginated customers
    const indexOfLastCustomer = currentPageCustomers * itemsPerPage;
    const indexOfFirstCustomer = indexOfLastCustomer - itemsPerPage;
    const currentCustomers = filteredCustomers.slice(indexOfFirstCustomer, indexOfLastCustomer);

    // Calculate paginated bills
    const indexOfLastBill = currentPageBills * itemsPerPage;
    const indexOfFirstBill = indexOfLastBill - itemsPerPage;
    const currentBills = filteredBills.slice(indexOfFirstBill, indexOfLastBill);

    // Handle page change for customers
    const handlePageChangeCustomers = (pageNumber) => {
        setCurrentPageCustomers(pageNumber);
    };

    // Handle page change for bills
    const handlePageChangeBills = (pageNumber) => {
        setCurrentPageBills(pageNumber);
    };
    
    return (
        <div className={`dashboard ${activeSection} ${darkMode ? "dark" : ""}`}>
            <main className="dashboard-main">
                <header className="dashboard-header">
                    <h2 className="clickable-title" onClick={() => setActiveSection("dashboard")}>
                        Kamagong Admin
                    </h2>
                    <button className="dark-mode-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                    <div className="header-buttons">
                        {["dashboard", "customers", "bills", "payments", "reports", "admin-profile"].map((section) => (
                            <button
                                key={section}
                                className={`header-button ${activeSection === section ? "active" : ""}`}
                                onClick={() => setActiveSection(section)}
                            >
                                {section.charAt(0).toUpperCase() + section.slice(1)}
                            </button>
                        ))}
                    </div>
                </header>

                {loading ? (
                    <p>Loading data...</p>
                ) : error ? (
                    <p className="error-message">{error}</p>
                ) : (
                    <>
                        {activeSection === "dashboard" && (
                            <div className="dashboard-content">
                                <div className="quick-stats">
                                    <div className="stat-card">
                                        <FiUsers className="stat-icon" />
                                        <h3>{stats.totalCustomers}</h3>
                                        <p>Total Customers</p>
                                    </div>
                                    <div className="stat-card">
                                        <FiFileText className="stat-icon" />
                                        <h3>{stats.pendingBills}</h3>
                                        <p>Pending Bills</p>
                                    </div>
                                    <div className="stat-card">
                                        <FiDollarSign className="stat-icon" />
                                        <h3>₱{stats.totalPayments.toLocaleString({ maximumFractionDigits: 2 })}</h3>
                                        <p>Total Payments</p>
                                    </div>
                                    <div className="stat-card">
                                        <FiDollarSign className="stat-icon" />
                                        <h3>₱{monthlyRevenue.toLocaleString({ maximumFractionDigits: 2 })}</h3>
                                        <p>Monthly Revenue<br />(not yet implemented)</p> 
                                    </div>
                                    <div className="stat-card">
                                        <FiDroplet className="stat-icon" />
                                        <h3>{stats.waterConsumption.toLocaleString(undefined, { maximumFractionDigits: 2 })}</h3>
                                        <p>Water Consumption (m³) <br />(not yet implemented)</p>
                                    </div>
                                </div>

                                <div className="recent-activity">
                                    <h2>Recent Activity</h2>
                                    <ul>
                                        {recentActivities.length === 0 ? (
                                            <li>No recent activities found.</li>
                                        ) : (
                                            recentActivities.map((activity, index) => (
                                                <li key={index}>{activity}</li>
                                            ))
                                        )}
                                    </ul>
                                </div>

                                <div className="quick-actions">
                                    <div className="quick-action-card" onClick={() => setActiveSection("customers")}>
                                        <FiUsers className="quick-action-icon" />
                                        <h3>Add New Customer</h3>
                                    </div>
                                    <div className="quick-action-card" onClick={() => setActiveSection("bills")}>
                                        <FiFileText className="quick-action-icon" />
                                        <h3>Add New Bill</h3>
                                    </div>
                                    <div className="quick-action-card" onClick={() => setActiveSection("payments")}>
                                        <FiDollarSign className="quick-action-icon" />
                                        <h3>Add New Payment</h3>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeSection === "customers" && (
                            <div className="customers-section">
                                <h2>Customers</h2>
                                <input
                                    type="text"
                                    placeholder="Search customers..."
                                    className="search-bar"
                                    value={searchQueryCustomers}
                                    onChange={(e) => setSearchQueryCustomers(e.target.value)}
                                />
                                <button className="add-customer-btn" onClick={() => setShowCustomerForm(true)}>
                                    + Add New Customer
                                </button>

                                <table className="customers-table">
                                    <thead>
                                        <tr>
                                            <th>Account #</th>
                                            <th>Full Name</th>
                                            <th>House Number</th>
                                            <th>Contact</th>
                                            <th>Email</th>
                                            <th>Debt (₱)</th>
                                            <th>Created at</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentCustomers.map((customer) => (
                                            <tr key={customer.accountnumber} className={customer.debt > 0 ? "unpaid" : ""}>
                                                <td>{customer.accountnumber}</td>
                                                <td>{customer.full_name}</td>
                                                <td>{customer.house_number}</td>
                                                <td>{customer.contact}</td>
                                                <td>{customer.email}</td>
                                                <td>₱{parseFloat(customer.debt).toLocaleString()}</td>
                                                <td>{new Date(customer.created_at).toLocaleString()}</td>
                                                <td>
                                                    <button className="edit-btn" onClick={() => handleEditCustomer(customer)}>Edit</button>
                                                    <button className="delete-btn" onClick={() => handleDeleteCustomer(customer.accountnumber)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="pagination">
                                    {Array.from({ length: Math.ceil(filteredCustomers.length / itemsPerPage) }, (_, index) => (
                                        <button key={index + 1} onClick={() => handlePageChangeCustomers(index + 1)} className={currentPageCustomers === index + 1 ? "active" : ""}>
                                            {index + 1}
                                        </button>
                                    ))}
                                </div>

                                {showCustomerForm && (
                                    <div className="modal-overlay" onClick={(e) => e.target.className === "modal-overlay" && setShowCustomerForm(false)}>
                                        <div className="modal">
                                            <h2>Add New Customer</h2>
                                            <p><strong>Account Number:</strong> SJ{"(Auto Generate)"}</p>
                                            <input
                                                type="text"
                                                placeholder="Full Name"
                                                value={newCustomer.full_name}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, full_name: e.target.value })}
                                            />
                                            <input
                                                type="text"
                                                placeholder="House Number"
                                                value={newCustomer.house_number}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, house_number: e.target.value })}
                                            />
                                            <input
                                                type="tel"
                                                placeholder="Contact Number"
                                                value={newCustomer.contact}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, contact: e.target.value.replace(/\D/g, '') })}
                                            />
                                            <input
                                                type="number"
                                                placeholder="Debt Amount (₱)"
                                                min="0"
                                                value={newCustomer.debt}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, debt: Math.max(0, Number(e.target.value)) })}
                                            />
                                            <input
                                                type="password"
                                                placeholder="Password"
                                                value={newCustomer.password}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, password: e.target.value })}
                                            />
                                            <input
                                                type="email"
                                                placeholder="Email"
                                                value={newCustomer.email}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                                            />
                                            <button onClick={handleAddCustomer}>Save</button>
                                            <button className="close-btn" onClick={() => setShowCustomerForm(false)}>Cancel</button>
                                        </div>
                                    </div>
                                )}

                                {/* Edit Customer Modal */}
                                {isEditing && currentCustomer && (
                                    <div className="modal-overlay" onClick={(e) => e.target.className === "modal-overlay" && setIsEditing(false)}>
                                        <div className="modal">
                                            <h2>Edit Customer</h2>
                                            <input
                                                type="text"
                                                placeholder="Full Name"
                                                value={currentCustomer .full_name}
                                                onChange={(e) => setCurrentCustomer({ ...currentCustomer, full_name: e.target.value })}
                                            />
                                            <input
                                                type="text"
                                                placeholder="House Number"
                                                value={currentCustomer.house_number}
                                                onChange={(e) => setCurrentCustomer({ ...currentCustomer, house_number: e.target.value })}
                                            />
                                            <input
                                                type="tel"
                                                placeholder="Contact Number"
                                                value={currentCustomer.contact}
                                                onChange={(e) => setCurrentCustomer({ ...currentCustomer, contact: e.target.value.replace(/\D/g, '') })}
                                            />
                                            <input
                                                type="number"
                                                placeholder="Debt Amount (₱)"
                                                min="0"
                                                value={currentCustomer.debt}
                                                onChange={(e) => setCurrentCustomer({ ...currentCustomer, debt: Math.max(0, Number(e.target.value)) })}
                                            />
                                            <button onClick={handleUpdateCustomer}>Update</button>
                                            <button className="close-btn" onClick={() => setIsEditing(false)}>Cancel</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        {activeSection === "bills" && (
                            <div className="bills-section">
                                <h2>Bills</h2>
                                <input
                                    type="text"
                                    placeholder="Search by Customer Name..."
                                    className="search-bar"
                                    value={searchQueryBills}
                                    onChange={(e) => setSearchQueryBills(e.target.value)}
                                />
                                <button className="add-bill-btn" onClick={() => setShowBillForm(true)}>
                                    + Add New Bill
                                </button>

                                {bills.length === 0 ? (
                                    <p>No bills found.</p>
                                ) : (
                                    <table className="bills-table">
                                        <thead>
                                            <tr>
                                                <th>Bill For</th>
                                                <th>Due Date</th>
                                                <th>Amount (₱)</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {currentBills.map((bill) => {
                                                const customer = customers.find(c => c.full_name === bill.customer); // Match by accountnumber
                                                return (
                                                    <tr key={bill.id} className={bill.status === "unpaid" ? "unpaid" : ""}>
                                                        <td>{customer ? customer.full_name : "Unknown Customer"}</td>
                                                        <td>{new Date(bill.due_date).toLocaleDateString()}</td>
                                                        <td>₱{parseFloat(bill.amount).toLocaleString()}</td>
                                                        <td>{bill.status}</td>
                                                        <td>
                                                            <button className="edit-btn" onClick={() => handleEditBill(bill)}>Edit</button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}

                                <div className="pagination">
                                    {Array.from({ length: Math.ceil(filteredBills.length / itemsPerPage) }, (_, index) => (
                                        <button key={index + 1} onClick={() => handlePageChangeBills(index + 1)} className={currentPageBills === index + 1 ? "active" : ""}>
                                            {index + 1}
                                        </button>
                                    ))}
                                </div>

                                {showBillForm && (
                                    <div className="modal-overlay" onClick={(e) => e.target.className === "modal-overlay" && setShowBillForm(false)}>
                                        <div className="modal">
                                            <h2>Add New Bill</h2>
                                            <div className="form-group">
                                                <label htmlFor="customer">Customer:</label>
                                                <select
                                                    id="customer"
                                                    value={newBill.customerId}
                                                    onChange={(e) => {
                                                        setNewBill({ ...newBill, customerId: e.target.value });
                                                    }}
                                                >
                                                    <option value="">Select an Account #</option>
                                                    {customers.map((customer) => (
                                                        <option key={customer.accountnumber} value={customer.accountnumber}>
                                                            {customer.accountnumber} - {customer.full_name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="dueDate">Due Date:</label>
                                                <input
                                                    type="date"
                                                    id="dueDate"
                                                    value={newBill.dueDate}
                                                    min={new Date().toISOString().split('T')[0]}
                                                    onChange={(e) => setNewBill({ ...newBill, dueDate: e.target.value })}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="amount">Amount (₱):</label>
                                                <input
                                                    type="number"
                                                    id="amount"
                                                    min="0"
                                                    value={newBill.amount}
                                                    onChange={(e) => setNewBill({ ...newBill, amount: e.target.value })}
                                                />
                                            </div>
                                            <button onClick={handleAddBill}>Save</button>
                                            <button className="close-btn" onClick={() => setShowBillForm(false)}>Cancel</button>
                                        </div>
                                    </div>
                                )}

                                {/* Edit Bill Modal */}
                                {isEditing && currentBill && (
                                    <div className="modal-overlay" onClick={(e) => e.target.className === "modal-overlay" && setIsEditing(false)}>
                                        <div className="modal">
                                            < h2>Edit Bill</h2>
                                            <div className="form-group">
                                                <label htmlFor="dueDate">Due Date:</label>
                                                <input
                                                    type="date"
                                                    id="dueDate"
                                                    value={currentBill.dueDate}
                                                    onChange={(e) => setCurrentBill({ ...currentBill, dueDate: e.target.value })}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="amount">Amount (₱):</label>
                                                <input
                                                    type="number"
                                                    id="amount"
                                                    min="0"
                                                    value={currentBill.amount}
                                                    onChange={(e) => setCurrentBill({ ...currentBill, amount: e.target.value })}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="status">Status:</label>
                                                <select
                                                    id="status"
                                                    value={currentBill.status}
                                                    onChange={(e) => setCurrentBill({ ...currentBill, status: e.target.value })}
                                                >
                                                    <option value="unpaid">Unpaid</option>
                                                    <option value="paid">Paid</option>
                                                </select>
                                            </div>
                                            <button onClick={handleUpdateBill}>Update</button>
                                            <button className="close-btn" onClick={() => setIsEditing(false)}>Cancel</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeSection === "payments" && (
                            <div className="payments-section">
                                <h2>Payments</h2>

                                {/* Payment Form */}
                                <form id="payment-form" onSubmit={handleSubmit}>
                                    <div className="full-payment-section">
                                        <h3>Enter Payment Details</h3>
                                        <div className="form-group">
                                            <label htmlFor="payment-type">Payment Type:</label>
                                            <select
                                                id="payment-type"
                                                value={paymentType}
                                                onChange={(e) => setPaymentType(e.target.value)}
                                            >
                                                <option value="account">Payment for Account</option>
                                                <option value="bill">Payment for Specific Bill</option>
                                            </select>
                                        </div>

                                        {paymentType === "account" && (
                                            <>
                                                <div className="form-group">
                                                    <label htmlFor="customer-name">Customer Name:</label>
                                                    <select
                                                        id="customer-name"
                                                        value={customerName}
                                                        onChange={(e) => setCustomerName(e.target.value)}
                                                        required
                                                    >
                                                        <option value="">Select a Customer</option>
                                                        {customers.map((customer) => (
                                                            <option key={customer.accountnumber} value={customer.full_name}>
                                                                {customer.full_name} - {customer.accountnumber}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="form-group">
                                                    <label htmlFor="payment-amount">Amount:</label>
                                                    <input
                                                        type="number"
                                                        id="payment-amount"
                                                        name="payment-amount"
                                                        placeholder="Enter payment amount"
                                                        value={paymentAmount}
                                                        onChange={(e) => setPaymentAmount(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {paymentType === "bill" && (
                                            <>
                                                <div className="form-group">
                                                    <label htmlFor="select-bill">Select Bill to Pay:</label>
                                                    <select
                                                        id="select-bill"
                                                        value={selectedBill}
                                                        onChange={(e) => setSelectedBill(e.target.value)}
                                                        required
                                                    >
                                                        <option value="">Select a Bill</option>
                                                        {bills.map((bill) => {
                                                            const customer = customers.find(c => c.full_name === bill.customer); // Find the customer by account number
                                                            return (
                                                                <option key={bill.id} value={bill.id}>
                                                                    {customer ? `${customer.full_name} - ₱${bill.amount} (Due: ${new Date(bill.due_date).toLocaleDateString()})` : `Unknown Customer - ₱${bill.amount} (Due: ${new Date(bill.due_date). toLocaleDateString()})`}
                                                                </option>
                                                            );
                                                        })}
                                                    </select>
                                                </div>
                                            </>
                                        )}

                                        <div className="form-group">
                                            <label htmlFor="payment-date"> Payment Date:</label>
                                            <input
                                                type="date"
                                                id="payment-date"
                                                name="payment-date"
                                                value={paymentDate}
                                                onChange={(e) => setPaymentDate(e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="payment-method">Payment Method:</label>
                                            <select
                                                id="payment-method"
                                                name="payment-method"
                                                value={paymentMethod}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                required
                                            >
                                                <option value="cash">Cash</option>
                                                <option value="credit">Credit</option>
                                                <option value="online">Online Transfer</option>
                                            </select>
                                        </div>

                                        <button type="submit" className="full-payment-btn">
                                            Submit Payment
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {activeSection === "reports" && (
                            <div className="reports-section">
                            NOT YET IMPLEMENTED
                                <h2>Reports</h2>
                                <div className="report-controls">
                                    <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                                        <option value="customer">Customer Report</option>
                                        <option value="billing">Billing Report</option>
                                        <option value="payment">Payment Report</option>
                                        <option value="consumption">Consumption Report</option>
                                    </select>
                                    <input
                                        type="date"
                                        placeholder="Start Date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                    />
                                    <input
                                        type="date"
                                        placeholder="End Date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                    />
                                    <button onClick={generateReport}>Generate Report</button>
                                </div>

                                {reportData.length > 0 && (
                                    <table className="report-table">
                                        <thead>
                                            <tr>
                                                <th>Account #</th>
                                                <th>Name</th>
                                                <th>Amount</th>
                                                <th>Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportData.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{item.accountnumber}</td>
                                                    <td>{item.full_name}</td>
                                                    <td>₱{parseFloat(item.amount).toLocaleString()}</td>
                                                    <td>{item.date}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {activeSection === "admin-profile" && (
                            <div className="admin-profile">
                                <h2>Admin Profile</h2>
                                {adminData ? (
                                    <>
                                        <img src={adminData.profilePicture || "https://via.placeholder.com/100"} alt="Admin Profile" />
                                        <p><strong>Name:</strong> {adminData.name}</p>
                                        <p><strong>Email:</strong> {adminData.email}</p>
                                        <p><strong>Role:</strong> {adminData.role}</p>
                                    </>
                                ) : (
                                    <p>Loading admin data...</p>
                                )}
                                <button className="logout-btn" onClick={handleLogout}>Log Out</button>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default Dashboard;