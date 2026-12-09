
import { useState, useEffect } from "react";

import {
  FolderKanban,
  Search,
  Plus,
  Grid2X2,
  CalendarDays,
  Activity,
  CheckCircle2,
  CircleHelp,
  MoreHorizontal,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const defaultProjects = [
  {
    id: "flowpay",
    name: "FlowPay Dashboard",
    category: "Product Design",
    description: "Designing a scalable financial dashboard focused on clarity and simplicity.",
    progress: 72,
    status: "In Progress",
    color: "bg-[#C7DDD0]",
    icon: "✳",
    iconColor: "text-emerald-700",
    due: "Due in 3 days",
    members: ["A", "K", "M"],
  },
  {
    id: "nova",
    name: "Nova Identity System",
    category: "Brand Design",
    description: "Developing a complete visual identity system with typography, logo and brand assets.",
    progress: 88,
    status: "Review",
    color: "bg-[#F1C2C4]",
    icon: "◉",
    iconColor: "text-rose-700",
    due: "Due tomorrow",
    members: ["S", "R"],
  },
  {
    id: "launch",
    name: "Launch Intro Sequence",
    category: "Motion Design",
    description: "Creating a short cinematic motion sequence for the product launch.",
    progress: 46,
    status: "Active",
    color: "bg-[#D7DFBD]",
    icon: "▶",
    iconColor: "text-green-700",
    due: "Due Feb 15",
    members: ["J", "A"],
  },
  {
    id: "payment",
    name: "Payment SDK",
    category: "Engineering",
    description: "Building a modular SDK for secure payment integrations.",
    progress: 12,
    status: "Planning",
    color: "bg-[#F4B58B]",
    icon: "⚒",
    iconColor: "text-orange-800",
    due: "Awaiting specifications",
    members: ["K"],
  },
  {
    id: "calendar",
    name: "Focus Calendar",
    category: "UI / Product",
    description: "Minimal scheduling tool designed to improve focus and work routines.",
    progress: 80,
    status: "Active",
    color: "bg-[#D6D0B9]",
    icon: "▦",
    iconColor: "text-green-800",
    due: "Due Feb 25",
    members: ["A", "M"],
  },
  {
    id: "assets",
    name: "Asset Explorer",
    category: "Web / Visual",
    description: "Interactive visualisation for an organised asset management system.",
    progress: 55,
    status: "Review",
    color: "bg-[#C8C6DF]",
    icon: "◉",
    iconColor: "text-indigo-700",
    due: "Reviewing assets",
    members: ["S", "K"],
  },
];

function ProjectCard({ project, onClick }) {
  return (
    <article
      onClick={onClick}
      className="group cursor-pointer rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-3 shadow-[0_3px_12px_rgba(100,75,45,0.04)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(100,75,45,0.10)]"
    >
      <div className={`flex h-32 items-center justify-center rounded-xl ${project.color}`}>
        <span className={`text-5xl ${project.iconColor}`}>
          {project.icon}
        </span>
      </div>

      <div className="mt-4 flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-medium text-[#A18B72]">
            {project.category}
          </p>

          <h3 className="mt-1 font-semibold text-[#3B3831]">
            {project.name}
          </h3>
        </div>

        <button
          onClick={(e) => e.stopPropagation()}
          className="rounded-lg p-1 text-[#A99A87] hover:bg-[#F4E8D8]"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>

      <p className="mt-2 min-h-[38px] text-xs leading-relaxed text-[#928473]">
        {project.description}
      </p>

      <div className="mt-4">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-[#8F806D]">Project progress</span>
          <span className="font-semibold text-[#575044]">
            {project.progress}%
          </span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-[#EEE3D4]">
          <div
            className="h-full rounded-full bg-[#739F91]"
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#F0E6D9] pt-3">
        <div className="flex -space-x-2">
          {project.members.map((member, index) => (
            <div
              key={`${member}-${index}`}
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FFF9EF] bg-[#E6C3A6] text-[10px] font-bold text-[#604E3E]"
            >
              {member}
            </div>
          ))}
        </div>

        <span className="text-[10px] text-[#958675]">
          {project.due}
        </span>
      </div>
    </article>
  );
}

function OverviewPanel() {
  return (
    <aside className="hidden xl:block w-[250px] shrink-0 space-y-5">
      <div>
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-[#494239]">
          <Activity size={17} className="text-[#658E9D]" />
          Project Overview
        </h2>

        <div className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4">
          <p className="text-[10px] font-semibold tracking-wider text-[#A18D76]">
            TOTAL WORKLOAD VALUE
          </p>
          <p className="mt-1 text-2xl font-bold text-[#37352F]">184.5k</p>
          <p className="mt-1 text-xs text-[#6F9C7C]">↑ 12% this month</p>
        </div>

        <div className="mt-3 rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4">
          <p className="text-[10px] font-semibold tracking-wider text-[#A18D76]">
            DELIVERY PACE
          </p>
          <p className="mt-1 text-2xl font-bold text-[#37352F]">
            4.2 <span className="text-xs font-medium">items/day</span>
          </p>
          <p className="mt-1 text-xs text-[#6F9C7C]">↑ Improving</p>
        </div>
      </div>

      <div>
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-[#494239]">
          <CalendarDays size={17} className="text-[#658E9D]" />
          Key Milestones
        </h2>

        {[
          ["Alpha Review", "Internal Review Phase"],
          ["Brand Presentation", "Mainstage Presentation"],
          ["Motion Export", "Final Export Delivery"],
        ].map(([title, subtitle]) => (
          <div
            key={title}
            className="mb-2 flex items-center gap-3 rounded-xl border border-[#EADCC9] bg-[#FFF9EF] p-3"
          >
            <CalendarDays size={16} className="text-[#A47C9C]" />
            <div>
              <p className="text-xs font-semibold text-[#4B453C]">{title}</p>
              <p className="text-[10px] text-[#9B8B78]">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-[#263847] p-4 text-white shadow-sm">
        <div className="flex items-center gap-2 text-xs text-[#C8D6D7]">
          <Activity size={15} />
          Platform Health
        </div>
        <p className="mt-3 text-3xl font-bold">99.9%</p>
        <p className="mt-1 text-xs text-[#9AC5AC]">Operational</p>

        <div className="mt-4 flex h-9 items-end gap-1">
          {[35, 55, 40, 75, 55, 90, 65, 80, 48, 68].map((height, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-[#8EB5A5]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}

function Dashboard() {
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [projectList, setProjectList] = useState(() => {
  try {
    const savedProjects = localStorage.getItem("syncspace-projects");

    if (!savedProjects) {
      return defaultProjects;
    }

    const parsedProjects = JSON.parse(savedProjects);

    if (!Array.isArray(parsedProjects)) {
      return defaultProjects;
    }

    // Give older projects an ID if they don't have one
    return parsedProjects.map((project, index) => ({
      ...project,
      id:
        project.id ||
        project.projectId ||
        `${(project.name || "project")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")}-${index}`,
      members: project.members || ["K"],
      progress: project.progress ?? 0,
      category: project.category || "General",
      description: project.description || "",
    }));
  } catch (error) {
    console.error("Error loading projects:", error);
    return defaultProjects;
  }
});

  const [showModal, setShowModal] = useState(false);

  const [newProject, setNewProject] = useState({
    name: "",
    category: "Product Design",
    description: "",
  });

  const filters = [
    "All",
    "Product Design",
    "Brand Design",
    "Motion",
    "Engineering",
  ];

  useEffect(() => {
    localStorage.setItem(
      "syncspace-projects",
      JSON.stringify(projectList)
    );
  }, [projectList]);

  const filteredProjects = projectList.filter((project) => {
    const matchesCategory =
      activeFilter === "All" ||
      project.category.toLowerCase().includes(activeFilter.toLowerCase());

    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      project.name.toLowerCase().includes(query) ||
      project.category.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  const handleCreateProject = (e) => {
    e.preventDefault();

    if (!newProject.name.trim()) return;

    const project = {
      id: crypto.randomUUID(),
      ...newProject,
      progress: 0,
      status: "Planning",
      color: "bg-[#C7DDD0]",
      icon: "✳",
      iconColor: "text-emerald-700",
      due: "Not scheduled",
      members: ["K"],
    };

    setProjectList((prev) => [project, ...prev]);

    setNewProject({
      name: "",
      category: "Product Design",
      description: "",
    });

    setActiveFilter("All");
    setSearchQuery("");
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-[#F0D9BA] p-3 md:p-5">
      <div className="mx-auto flex min-h-[calc(100vh-24px)] max-w-[1600px] overflow-hidden rounded-[20px] border border-[#E4CBAA] bg-[#F8E9D3] shadow-xl sm:min-h-[calc(100vh-40px)] sm:rounded-[24px]">

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-5 sm:py-7 md:px-8">

          <header className="mb-7 flex flex-col items-stretch justify-between gap-4 sm:mb-9 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-[#A18C74]">
                WORKSPACE / OVERVIEW
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#35332E]">
                Project Workspace
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#E8D8C4] bg-[#FFF9EF] px-3 py-2 sm:flex-none">
                <Search size={16} className="text-[#A18C74]" />

                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-[#A18C74] sm:w-36"
                />

                {searchQuery && (
                  <button onClick={() => setSearchQuery("")}>
                    <span className="text-[#A18C74]">×</span>
                  </button>
                )}
              </div>

              <button
                onClick={() => setShowModal(true)}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#648DAD] px-4 py-2.5 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#527B9B] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#648DAD] focus-visible:ring-offset-2"
              >
                <Plus size={15} />
                New Project
              </button>
            </div>
          </header>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                    activeFilter === filter
                      ? "bg-[#648DAD] text-white shadow-sm"
                      : "bg-[#F4E5D0] text-[#81715F] hover:bg-[#EAD5B9]"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#81715F]">
              <span>{filteredProjects.length} projects</span>
              <Grid2X2 size={16} />
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-5 2xl:gap-7">
            <section className="min-w-0 flex-1">
              {filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                 {filteredProjects.map((project, index) => (
  <ProjectCard
    key={project.id || index}
    project={project}
    onClick={() => {
      if (!project.id) {
        console.error("Project ID is missing:", project);
        return;
      }

      navigate(`/workspace/${project.id}`);
    }}
  />
))}
                </div>
              ) : (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#D9C4A8] bg-[#FFF9EF] p-8 text-center">
                  <FolderKanban size={40} className="text-[#B5A18A]" />

                  <h3 className="mt-4 font-semibold text-[#494239]">
                    No projects found
                  </h3>

                  <p className="mt-2 text-sm text-[#958675]">
                    Try changing your search or category filter.
                  </p>

                  <button
                    onClick={() => {
                      setActiveFilter("All");
                      setSearchQuery("");
                    }}
                    className="mt-4 rounded-lg bg-[#648DAD] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </section>

            <OverviewPanel />
          </div>

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8D8C4] pt-4 text-[11px] text-[#9C8B76]">
            <span>© 2026 SyncSpace Workspace</span>

            <span className="flex flex-wrap items-center gap-2">
              <CheckCircle2 size={13} />
              All changes saved
              <CircleHelp size={14} />
            </span>
          </footer>
        </main>

        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#42372B]/40 p-3 backdrop-blur-sm sm:p-4"
            onClick={() => setShowModal(false)}
          >
            <div
              className="my-4 w-full max-w-md rounded-3xl border border-[#EADCC9] bg-[#FFF9EF] p-5 shadow-2xl sm:my-6 sm:p-7"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#A18C74]">
                    Workspace
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-[#35332E]">
                    Create Project
                  </h2>

                  <p className="mt-1 text-sm text-[#958675]">
                    Let's bring a new idea to life.
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg px-3 py-1 text-xl text-[#958675] hover:bg-[#F1E5D5]"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                    Project Name
                  </label>

                  <input
                    required
                    maxLength={60}
                    value={newProject.name}
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        name: e.target.value,
                      })
                    }
                    placeholder="e.g. Website Redesign"
                    className="w-full rounded-xl border border-[#E6D5BF] bg-white px-4 py-3 text-sm text-[#494239] outline-none transition focus:border-[#648DAD]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                    Category
                  </label>

                  <select
                    value={newProject.category}
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        category: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E6D5BF] bg-white px-4 py-3 text-sm text-[#494239] outline-none focus:border-[#648DAD]"
                  >
                    <option>Product Design</option>
                    <option>Brand Design</option>
                    <option>Motion</option>
                    <option>Engineering</option>
                    <option>UI / Product</option>
                    <option>Web / Visual</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                    Description
                  </label>

                  <textarea
                    maxLength={200}
                    rows={3}
                    value={newProject.description}
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        description: e.target.value,
                      })
                    }
                    placeholder="What is this project about?"
                    className="w-full resize-none rounded-xl border border-[#E6D5BF] bg-white px-4 py-3 text-sm text-[#494239] outline-none focus:border-[#648DAD]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-[#E6D5BF] px-5 py-2.5 text-sm font-medium text-[#81715F] hover:bg-[#F4E5D0]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-[#648DAD] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#527B9B]"
                  >
                    Create Project
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Dashboard;
