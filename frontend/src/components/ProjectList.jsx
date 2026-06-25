import React from 'react';
import ProjectCard from './ProjectCard';
import EmptyState from './EmptyState';
import Spinner from './Spinner';

const ProjectList = ({ projects, loading, onEdit, onDelete, onViewDetails, onClearFilters, hasActiveFilters }) => {
  if (loading) {
    return <Spinner size="large" />;
  }

  if (projects.length === 0) {
    return (
      <EmptyState 
        onClearFilters={onClearFilters} 
        hasActiveFilters={hasActiveFilters} 
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full animate-fade-in">
      {projects.map(project => (
        <ProjectCard
          key={project._id}
          project={project}
          onEdit={onEdit}
          onDelete={onDelete}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
};

export default ProjectList;
