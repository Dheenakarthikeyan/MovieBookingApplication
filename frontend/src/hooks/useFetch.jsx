import React from 'react'
import { useState,useEffect } from 'react'
import axios from "axios";

const useFetch = (endpoint) => {

    const [data, setdata] = useState([]);
   

    
   

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Ensure baseURL handles trailing slashes properly or just concatenate.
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

export default useFetch
