import React, { useState, useEffect } from "react";

const CustomerList = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCustomers = async () => {
            const accessToken = localStorage.getItem("access_token");  // Get token from localStorage

            if (!accessToken) {
                setError("You need to be logged in.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch("http://127.0.0.1:8000/api/customers/", {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${accessToken}`,  // Include token in the header
                    },
                });

                const data = await response.json();

                if (response.ok) {
                    setCustomers(data.customers);  // Assuming `data.customers` contains customer data
                } else {
                    setError(data.error || "Failed to load customers.");
                }
            } catch (error) {
                setError("An error occurred while fetching data.");
                console.error("Fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCustomers();
    }, []); // Runs once when the component mounts

    if (loading) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;

    return (
        <div>
            <h1>Customer List</h1>
            <ul>
                {customers.map((customer) => (
                    <li key={customer.id}>{customer.name}</li>
                ))}
            </ul>
        </div>
    );
};

export default CustomerList;
