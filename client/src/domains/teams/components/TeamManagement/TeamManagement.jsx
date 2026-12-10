import React from 'react';
import TeamCreationForm from './components/TeamCreationForm/TeamCreationForm';
import TeamCardGrid from './components/TeamCardGrid/TeamCardGrid';
import TeamDetailModal from './components/TeamDetailModal/TeamDetailModal';
import './Teams.css';

/**
 * TeamManagement - Orchestrator for the Team Management tab in Tournament Setup
 */
export default function TeamManagement({
    data,
    config,
    isCompleted,
    navigate,
    onCreateTeam,
    addTeam,
    handleCreateTeam,
    isAddingTeam,
    newTeam,
    setNewTeam,
    handleSaveTeamEdit,
    handleDeleteTeam,
    editTeamData,
    setEditTeamData,
    isEditingSelectedTeam,
    setIsEditingSelectedTeam,
    selectedTeam,
    setSelectedTeam,
    theme,
    onOpenImport
}) {
    return (
        <div className="animate-fade-in teams-setup">
            {/* 1. Creator Sidebar Form */}
            <TeamCreationForm 
                isCompleted={isCompleted}
                newTeam={newTeam}
                setNewTeam={setNewTeam}
                handleCreateTeam={handleCreateTeam || onCreateTeam || addTeam}
                isAddingTeam={isAddingTeam}
                onOpenImport={onOpenImport}
                theme={theme}
            />

            {/* 2. Registered Teams Card Grid */}
            <TeamCardGrid 
                teams={data.teams}
                onSelectTeam={setSelectedTeam}
                onDeleteTeam={handleDeleteTeam}
                isCompleted={isCompleted}
                onOpenImport={onOpenImport}
                theme={theme}
            />

            {/* 3. Team Detail / Edit Modal */}
            <TeamDetailModal 
                selectedTeam={selectedTeam}
                setSelectedTeam={setSelectedTeam}
                isEditingSelectedTeam={isEditingSelectedTeam}
                setIsEditingSelectedTeam={setIsEditingSelectedTeam}
                editTeamData={editTeamData}
                setEditTeamData={setEditTeamData}
                handleSaveTeamEdit={handleSaveTeamEdit}
                handleDeleteTeam={handleDeleteTeam}
                isCompleted={isCompleted}
                theme={theme}
                data={data}
                config={config}
                navigate={navigate}
            />
        </div>
    );
}
