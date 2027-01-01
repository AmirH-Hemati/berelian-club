import Styles from "./Dashboard.module.css";

import shadow from "@/../public/shadow.svg";
import dashboardPage from "@/../public/dashboard.png";
import dashboardDark from "@/../public/dashboardDark.png";

import Image from "next/image";

export default function Dashboard() {
  return (
    <div className={Styles.container}>
      <Image src={shadow} className={Styles.shadow} alt="shadow" />

      <Image src={shadow} className={Styles.shadow} alt="shadow" />

      {/* Light mode */}
      <Image
        src={dashboardPage}
        className={`${Styles.image} block dark:hidden`}
        alt="داشبورد برلیان"
      />

      {/* Dark mode */}
      <Image
        src={dashboardDark}
        className={`${Styles.image} hidden dark:block`}
        alt="داشبورد برلیان در حالت تاریک"
      />
    </div>
  );
}
