import  mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        maxlength: 40
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    college: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
        required: true
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    contributions:{
        type:Number,
        default:0
    },
    isBlocked:{
        type:Boolean,
        default:false
    }              
}, { timestamps: true })


const User = mongoose.model('User', userSchema)
export default User