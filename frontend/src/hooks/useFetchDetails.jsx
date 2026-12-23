import React from 'react'
import { useState, useEffect } from 'react'
import axios from "axios";

const useFetchDetails = (endpoint) => {

    const [data, setdata] = useState({});


    useEffect(() => {
        const fetchData = async () => {
            try {
                const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";
                const res = await axios.get(`${baseURL}${endpoint}`);
                setdata(res.data);
            } catch (error) {
                console.error("Error fetching movies:", error);
            }
        };

        fetchData();
    }, [endpoint]);
    return {
        data
    }


}


export default useFetchDetails
