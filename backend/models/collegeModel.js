import  mongoose from "mongoose"

const collegeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    leadboard:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
})  

collegeSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } })
const College=mongoose.model('College', collegeSchema) 
export default College