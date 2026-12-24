import hrmisImg from "@/assets/HRMIS.png";
import healthySelfImg from "@/assets/Healthyself.png";
import videokehanImg from "@/assets/videokehan.jpeg";
import cogtenderImg from "@/assets/cogtender.png";
export type ProjectStatus = "Shipped" | "Featured" | "Available" | "Live" | "Capstone Project" | "Internship Project";

export interface Project {
  title: string;
  desc: string;
  tags: string[];
  status: ProjectStatus;
  image?: string;
  imageAlign?: "top";
  liveUrl?: string;
}

export const projects: Project[] = [
  {
    title: "Videokehan",
    desc: "Videokehan is a multi-device karaoke web app that lets you create a karaoke room and invite friends to join using a QR code or room code—without requiring guests to download an app or create an account. Use a TV, laptop, tablet, or spare phone as your karaoke display while everyone joins from their own devices, add songs to a shared queue, get scored with stars and confetti when a song ends, and pick a color theme for the whole room. It's also installable to your home screen and opens full-screen like a native app. Enjoy a convenient, interactive karaoke experience anytime, anywhere!",
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "Laravel", "MySQL", "TanStack Query", "Laravel Reverb", "Laravel Echo","WebSockets"],
    status: "Live",
    liveUrl: "https://videokehan.com",
    image: videokehanImg,
    imageAlign: "top",
  },
  {
    title: "CogTender",
    desc: "CogTender is a simple, affordable CMMS (computerized maintenance management system) built for small maintenance teams. It brings work orders, preventive maintenance schedules that auto-generate work orders, QR codes on every machine for history and breakdown reporting, spare parts inventory with low-stock alerts, and downtime/MTTR/cost reports into one place—priced per team, not per user.",
    tags: ["React", "TypeScript", "Vite","Tailwind CSS", "PWA", "C#", "ASP.NET Core Web API", "Entity Framework Core", "SQL Server"],
    status: "Live",
    liveUrl: "https://cogtender.com",
    image: cogtenderImg,
    imageAlign: "top",
  },
  {
    title: "HRMIS",
    desc: "A Human Resource Management Information System (HRMIS) featuring face recognition for attendance tracking, employee records management, and payroll processing. Developed collaboratively with another developer during my internship at the Department of Information and Communications Technology (DICT).",
    tags: ["Laravel", "Blade", "MS SQL Server", "Bootstrap", "REST API"],
    status: "Internship Project",
    image: hrmisImg,
  },
  {
    title: "Food Kiosk Self-Ordering System",
    desc: "A Food Kiosk Self-Ordering System with real-time order processing and centralized menu management, designed to improve ordering efficiency and enhance the customer experience.",
    tags: ["Laravel", "Blade", "HTML5", "CSS3", "JavaScript", "Bootstrap", "MySQL"],
    status: "Capstone Project",
    image: healthySelfImg,
  },

];
