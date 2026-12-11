/* =========================================================
   KAFEEL A. — SITE DATA
   ---------------------------------------------------------
   This is the only file you need to edit for content updates.
   ========================================================= */

const SITE = {
  name: "Kafeel A",
  role: "Aspiring Software Developer",
  email: "mohammedkafeel178@gmail.com",
  github: "https://github.com/kafeel007",
  linkedin: "https://www.linkedin.com/in/kafeel-a-381015453/",
  instagram: "https://www.instagram.com/kafeelcodes/",
  location: "Trichy, Tamil Nadu, India",
  photo: "assets/images/kafeel.jpg",
};

/* ---------------------------------------------------------
   SKILLS
   Only the tools Kafeel actually uses. No percentages.
   --------------------------------------------------------- */
const SKILLS = [
  {
    id: "c",
    name: "C",
    category: "Programming Languages",
    icon: "assets/icons/c.svg",
    description:
      "Where I learned the fundamentals — data types, memory, pointers and structured problem solving.",
  },
  {
    id: "python",
    name: "Python",
    category: "Programming Languages",
    icon: "assets/icons/python.svg",
    description:
      "A readable language I use to practise logic, scripting and small problem-solving exercises.",
  },
  {
    id: "java",
    name: "Java",
    category: "Programming Languages",
    icon: "assets/icons/java.svg",
    description:
      "Object-oriented programming — classes, objects and how larger programs are put together.",
  },
  {
    id: "html",
    name: "HTML",
    category: "Web Technology",
    icon: "assets/icons/html.svg",
    description:
      "The structure of every web page, and the foundation I'm building my front-end skills on.",
  },
  {
    id: "css",
    name: "CSS",
    category: "Web Technology",
    icon: "assets/icons/css.svg",
    description:
      "Layout, colour and responsive styling — the layer that turns plain markup into a real interface.",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "Web Technology",
    icon: "assets/icons/javascript.svg",
    description:
      "The language that makes pages interactive, from small DOM effects to the logic behind this portfolio.",
  },
  {
    id: "git",
    name: "Git",
    category: "Developer Tools",
    icon: "assets/icons/git.svg",
    description:
      "Version control for tracking changes and building a cleaner, more professional workflow.",
  },
  {
    id: "github",
    name: "GitHub",
    category: "Developer Tools",
    icon: "assets/icons/github.svg",
    description:
      "Where I publish code, follow other developers and keep learning in public.",
  },
];

/* ---------------------------------------------------------
   PROJECTS
   ---------------------------------------------------------
   The site starts with an empty state because no projects
   are finished yet. To add one, uncomment the example below
   and fill in real details. The grid, filters and links are
   generated automatically from this array.

   {
     title: "Project name",
     description: "One or two clear lines about what it does and what you learned.",
     image: "assets/images/project-name.jpg",   // optional
     tech: ["Python", "HTML"],                  // used for filtering
     github: "https://github.com/kafeel007/...", // optional
     demo: "https://...",                        // optional
     year: "2026",                               // optional
     status: "In progress"                       // optional
   }
   --------------------------------------------------------- */
const PROJECTS = [];

/* Expose the data to script.js */
window.SITE = SITE;
window.SKILLS = SKILLS;
window.PROJECTS = PROJECTS;
