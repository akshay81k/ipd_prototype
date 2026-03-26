import React, { createContext, useContext, useState } from 'react';
import { INITIAL_LISTINGS } from '../utils/mockData';

const ProjectContext = createContext(null);

function loadProjects() {
  try {
    const saved = localStorage.getItem('ks_projects');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return INITIAL_LISTINGS;
}

export function ProjectProvider({ children }) {
  const [projects, setProjects] = useState(loadProjects);

  const saveProjects = (list) => {
    setProjects(list);
    localStorage.setItem('ks_projects', JSON.stringify(list));
  };

  const addProject = (project) => {
    const updated = [...projects, project];
    saveProjects(updated);
  };

  const updateProject = (id, changes) => {
    const updated = projects.map(p => p.id === id ? { ...p, ...changes } : p);
    saveProjects(updated);
  };

  return (
    <ProjectContext.Provider value={{ projects, addProject, updateProject }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  return useContext(ProjectContext);
}
