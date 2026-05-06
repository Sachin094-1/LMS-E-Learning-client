'use client'
import { FC, useState } from 'react';
import { useSelector } from 'react-redux';
import Header from '../components/Header';
import Protected from '../hooks/useProtected';
import Heading from '../utils/Heading';
import Profile from "./components/Profile/Profile";


type Props = {}

const page: FC<Props> = (props) => {
    const [open, setOpen] = useState(false);
    const [activeItem, setActiveItem] = useState(5);
    const [route, setRoute] = useState("Login");
    const { user } = useSelector((state: any) => state.auth);
    return (
        <div>
            <Protected>
                <Heading
                    title="My Profile - LMS E-Learning"
                    description="LMS is a platform for students to learn and get help from teachers"
                    keywords="Programming, MEAN, React.JS"
                />
                <Header
                    open={open}
                    setOpen={setOpen}
                    activeItem={activeItem}
                    setRoute={setRoute}
                    route={route}
                />
                <Profile
                    user={user}
                />

            </Protected>
        </div>
    )
}

export default page;