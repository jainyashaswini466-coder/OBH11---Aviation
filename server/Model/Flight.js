import mongoose from 'mongoose'

const flightSchema = new mongoose.Schema({
    flightNumber :{
        type: String,
        unique : true
    } ,
    airline : String,
    origin : String,
    destination : String,
    departure : Date,
    arrival : Date,
    price : Number,
    totalSeats : Number,
    availableSeats : Number
})

const Flight = mongoose.model('Flight', flightSchema)

export default Flight
