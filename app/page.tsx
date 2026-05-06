'use client'
import { FC, useState } from "react";
import Header from "./components/Header";
import Categories from "./components/Route/Categories";
import Courses from "./components/Route/Courses";
import FAQ from "./components/Route/FAQ";
import Footer from "./components/Route/Footer";
import Hero from "./components/Route/Hero";
import Reviews from "./components/Route/Reviews";
import Heading from "./utils/Heading";

const Page: FC = () => {
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");

  const openLoginModal = () => {
    setRoute("Login");
    setOpen(true);
  };

  return (
    <div>
      <Heading
        title="LMS ELearning"
        description="LMS is a platform for students to learn and get help from teachers"
        keywords="Programming, MEAN, React.JS"
      />
      <Header
        open={open}
        setOpen={setOpen}
        activeItem={0}
        setRoute={setRoute}
        route={route}
      />
      <Hero />
      <Categories />
      <Courses onOpenLogin={openLoginModal} />
      <Reviews />
      <FAQ />
      <Footer />
    </div>
  );
};

export default Page;
