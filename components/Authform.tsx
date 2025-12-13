"use client"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { Input } from "@/components/ui/input"

import {Form,
} from "@/components/ui/form"
import Link from "next/link";
import {toast} from "sonner";
import Formfeild from "@/components/Formfeild";
import {name} from "next/dist/server/ci-info";
import {useRouter} from "next/navigation";
import {createUserWithEmailAndPassword, signInWithEmailAndPassword} from "@firebase/auth";
import { auth } from "@/firebase/client";
import {signIn, signUp} from "@/lib/actions/auth.action";

const authFormSchema = (type: FormType) => {
    return z.object(
        {
            name : type === 'sign-up' ? z.string().min(3):z.string().optional(),
            email: z.string().email(),
            password: z.string().min(6),
        }
    )
}

const Authform = ({type}:{ type:FormType}    ) => {
    const router=useRouter();
    const formSchema=authFormSchema(type)
    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            email:"",
            password: "",

        },
    })

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof formSchema>) {
        try{
            if(type === 'sign-up'){
                const { name, email, password } = values;

                const userCredentials =await createUserWithEmailAndPassword(auth, email, password);
                const result = await signUp({
                    uid: userCredentials.user.uid,
                    name: name!,
                    email,
                    password,
                })

                if(!result?.success){
                    toast.error(result?.message);
                    return;

                }
                toast.success("Account created successfully. Please sign in.");
                router.push("/sign-in");
                console.log('SIGN UP',values);

            }else {
                const { email, password } = values;
                const userCredentials =await signInWithEmailAndPassword(auth, email, password);
                const idToken =await userCredentials.user.getIdToken();

                 if(!idToken){
                     toast.error("Sign in failed: Unable to get ID token.");
                     return;
                 }

                 const result = await signIn({
                     email,
                     idToken
                 })

                // Check if server-side sign-in was successful
                if (!result?.success) {
                    toast.error(result?.message || "Sign in failed on server.");
                    return;
                }

                toast.success("Sign in successfully.");
                router.push("/");
                console.log('SIGN IN',values);
            }

        }catch(error: any){
            console.log("Sign in error:", error);
            // Provide more specific error messages
            if (error.code === 'auth/user-not-found') {
                toast.error('No account found with this email address.');
            } else if (error.code === 'auth/wrong-password') {
                toast.error('Incorrect password. Please try again.');
            } else if (error.code === 'auth/invalid-email') {
                toast.error('Invalid email address format.');
            } else if (error.code === 'auth/too-many-requests') {
                toast.error('Too many failed attempts. Please try again later.');
            } else {
                toast.error(`Sign in failed: ${error.message || 'Unknown error'}`);
            }
        }
    }
    const isSignIn=type === 'sign-in';
    return (
        <div className="card-border lg:min-w-[566px]">
            <div className="flex flex-col gap-6 card py-14 px-10  ">
                <div className="flex flex-row gap-2 justify-center">
                    <Image src="/logo.svg" alt="Logo" width={38} height={32}/>
                    <h2  className="text-primary-100"> PrepWise</h2>
                </div>
                <h3> Practice job interview with AI</h3>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6 mt-4 form">
                        {!isSignIn && (
                            <Formfeild control={form.control}
                                       name="name"
                                       label="Name"
                                       placeholder="Your Name"
                            />

                        )}
                        <Formfeild control={form.control}
                                   name="email"
                                   label="Email"
                                   placeholder="Your email address"
                                   type="email"
                        />
                        <Formfeild control={form.control}
                                   name="password"
                                   label="Password"
                                   placeholder="Your Password"
                                   type="password"
                        />
                        <Button className="btn" type="submit">{isSignIn?'Sign-in':'Create an Account'}</Button>
                    </form>
                </Form>
                <p className="text-center">
                    {isSignIn ? 'No account yet?': 'Have an account already?'}
                    <Link href={!isSignIn ?'/sign-in' : '/sign-up'} className="font-bold text-user-primary ml-1" >
                        {!isSignIn ? 'Sign in' : 'Sign up'}
                    </Link>

                </p>
            </div>
        </div>
    )
}
export default Authform