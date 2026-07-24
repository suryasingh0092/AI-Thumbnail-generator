import {Request , Response} from 'express'
import User from '../models/user.js';
import bcrypt from 'bcrypt'

// Controllers for user registration

export const registerUser = async (req: Request, res: Response)=>
{
    try {
        const{ name , email , password} = req.body;

        // find user by email
        const user = await User.findOne({email});
        if(user)
        {
            return res.status(400).json({message: 'User already exists'})
        }

        // enrcypt the password

        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save()

        // setting data in session
        req.session.isLoggedIn= true;
        req.session.userId = newUser._id;

        return res.json({
            message: 'Account created successfully',
            user : {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        })

    }catch (error : any){
        console.log(error);
        res.status(500).json({message: error.message })

    }

}


//  controllers for user login

export const loginUser = async (req: Request, res: Response)=> {
    try{
         const{email , password} = req.body;

        // find user by email
        const user = await User.findOne({email}).select('+password');
        if(!user)
        {
            return res.status(400).json({message: 'invalid email or Password'});
        }
        if (!user.password) {
            return res.status(500).json({ message: 'Password hash missing in database' });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if(!isPasswordCorrect)
        {
            return res.status(400).json({message: 'invalid email or Password'})
        }

        

       

        // setting data in session
        req.session.isLoggedIn= true;
        req.session.userId = user._id;

        return res.json({
            message: 'Login Successful',
            user : {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        })


    }catch(error : any)
    {
        console.log(error);
        res.status(500).json({message: error.message })

    }
}

// controllers for user Logout
export const logoutUser = async (req: Request, res: Response)=> {
    req.session.destroy((error : any) => {
        if(error)
        {
             console.log(error)
             return res.status(500).json({message : error.message})
        }
    })
    res.clearCookie('connect.sid');
    return res.json({message:'Logout Successfully'})
}

// Controllers for User verify 
export const verifyUser = async (req: Request, res: Response) =>
{
    try
    {
        const {userId} = req.session;

        const user = await User.findById(userId).select('-password')

        if(!user){
            return res.status(400).json({message: 'Invalid user'});

        }

        return res.json({user});
    }
    catch(error: any){
        console.log(error)
        res.status(500).json({message : error.message})
    }
}

// Temporary route in your auth controller
export const deleteUser = async (req: Request, res: Response) => {
    await User.deleteOne({ email: "demo@suryathakur.dev" });
    res.json({ message: "Broken user deleted" });
}
