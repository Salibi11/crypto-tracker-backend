import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { connection } from "./config/db.js"; 
import {startCronJobs} from "./services/cronService.js";

import userRoutes from "./routes/userRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import cryptoRoutes from "./routes/cryptoRoutes.js"; 




const app = express();

//ACTIVE GENERAL COMPILERS
app.use(express.json());
app.use(cookieParser());
//ACTIVE ROUTES
app.use("/api/users", userRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/cryptos", cryptoRoutes);

const startServer = async () => {
    await connection();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT,'0.0.0.0', () => {
        console.log(`Server is running on port ${PORT}`); });

    startCronJobs();    
  
};

startServer();
