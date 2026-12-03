const Chamber = require("../models/chamber");
const addChamber = async (req, res) => {
    try{
        const{
            chamberName,
            zoneType,
            capacity,
            temperature,
            ratePerUnitPerDay
        } = req.body;
        if(!chamberName||!zoneType||capacity == null||temperature == null||ratePerUnitPerDay == null){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        if(!["Chilled", "Frozen", "Deep-Freeze"].includes(zoneType) ){
            return res.status(400).json({
                success: false,
                message: "Invalid zone type"
            });
        }
        if(capacity<= 0||ratePerUnitPerDay < 0){
            return res.status(400).json({
                success: false,
                message: "Invalid capacity or rate"
            });
        }
        const existingChamber = await Chamber.findOne({
            chamberName
        });
        if(existingChamber){
            return res.status(400).json({
                success: false,
                message: "Chamber already exists"
            });
        }
        const chamber = new Chamber({
            chamberName,
            zoneType,
            capacity,
            availableCapacity: capacity,
            temperature,
            ratePerUnitPerDay,
            status: "Available"
        });
        await chamber.save();
        res.status(201).json({
            success: true,
            message: "Chamber added successfully",
            data: chamber
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getAllChambers = async (req, res) => {
    try{
        const chambers = await Chamber.find();
        res.status(200).json({
            success: true,
            message: "Chambers fetched successfully",
            data: chambers
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getChamberById = async (req, res) => {
    try{
        const chamber = await Chamber.findById(req.params.id);
        if(!chamber){
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "Chamber fetched successfully",
            data: chamber
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const updateChamber = async(req, res)=>{
    try{
        const chamber = await Chamber.findById(req.params.id);
        if (!chamber) {
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }
        const allowedFields = [
            "chamberName",
            "zoneType",
            "temperature",
            "ratePerUnitPerDay",
            "status"
        ];
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                chamber[field] = req.body[field];
            }
        });
        await chamber.save();
        res.status(200).json({
            success: true,
            message: "Chamber updated successfully",
            data: chamber
        });
     }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const deleteChamber = async (req, res) => {
    try {
        const chamber = await Chamber.findById(req.params.id);
        if(!chamber){
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }
        if(chamber.availableCapacity !== chamber.capacity){
            return res.status(400).json({
                success: false,
                message: "Cannot delete chamber while it contains stored goods"
            });
        }
        await Chamber.findByIdAndDelete(req.params.id);
        res.status(200).json({
            success: true,
            message: "Chamber deleted successfully"
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {addChamber,getAllChambers, getChamberById, updateChamber,deleteChamber};