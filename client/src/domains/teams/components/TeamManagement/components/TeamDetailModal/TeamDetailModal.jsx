import React, { useRef, useEffect } from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import Modal from '@shared/components/Modal';
import TeamEditForm from './TeamEditForm';
import SquadComposition from './components/SquadComposition/SquadComposition';
import AcquiredPlayersList from './components/AcquiredPlayersList/AcquiredPlayersList';
import './TeamDetailModal.css';

/**
 * TeamDetailModal - Modal orchestrator for squad composition, acquired player list, or inline edit form
 */
export default function TeamDetailModal({
    team,
    selectedTeam: propSelectedTeam,
    setSelectedTeam,
    onClose,
    squad: propSquad,
    isEditingSelectedTeam = false,
    setIsEditingSelectedTeam,
    editTeamData,
    setEditTeamData,
    handleSaveTeamEdit,
    handleDeleteTeam,
    isCompleted,
    theme,
    data,
    config,
    auctionId
}) {
    const squadListRef = useRef(null);
    const activeTeam = team || propSelectedTeam;

    useEffect(() => {
        if (squadListRef.current) {
            squadListRef.current.scrollTop = 0;
        }
    }, [activeTeam?._id]);

    if (!activeTeam) return null;

    const squad = propSquad || (activeTeam.players || []).map(playerEntry => {
        const pId = typeof playerEntry === 'object' ? playerEntry._id : playerEntry;
        return (data?.players || []).find(x => x._id === pId);
    }).filter(Boolean);

    const realSpent = squad.reduce((total, p) => total + (p.soldPrice || 0), 0);
    const realRemaining = activeTeam.budget - realSpent;

    const roleCounts = {};
    squad.forEach(p => {
        if (p.role) {
            const upRole = p.role.toUpperCase();
            roleCounts[upRole] = (roleCounts[upRole] || 0) + 1;
            roleCounts[p.role] = (roleCounts[p.role] || 0) + 1;
        }
    });

    const initials = activeTeam.logoText || activeTeam.name.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase();
    const onDeleteActiveTeam = !isCompleted && handleDeleteTeam
        ? () => handleDeleteTeam(activeTeam._id, activeTeam.name, squad.length)
        : null;

    const handleClose = () => {
        if (onClose) onClose();
        if (setSelectedTeam) setSelectedTeam(null);
        if (setIsEditingSelectedTeam) setIsEditingSelectedTeam(false);
    };

    return (
        <Modal
            isOpen={!!activeTeam}
            onClose={handleClose}
            maxWidth={isEditingSelectedTeam ? "32rem" : "47.5rem"}
            bannerColor={activeTeam.color}
            className="team-edit-modal-container"
            theme={theme}
            title={
                isEditingSelectedTeam ? (
                    <div className="team-edit-modal__title-row">
                        <Edit2 className="w-5 h-5 text-accent" />
                        <h2 className="team-edit-modal__name">Edit Team Details</h2>
                    </div>
                ) : (
                    <div className="team-edit-modal__header">
                        <div className="team-edit-modal__header-left">
                            <div 
                                className="team-edit-modal__logo"
                                style={{ '--team-color': activeTeam.color }}
                            >
                                <span className="team-edit-modal__logo-text">{initials}</span>
                            </div>
                            <div className="team-edit-modal__details">
                                <div className="team-edit-modal__title-row">
                                    <h2 className="team-edit-modal__name">{activeTeam.name}</h2>
                                    {!isCompleted && setIsEditingSelectedTeam && setEditTeamData && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditTeamData({
                                                    name: activeTeam.name,
                                                    budget: activeTeam.budget,
                                                    color: activeTeam.color,
                                                    logoText: activeTeam.logoText || '',
                                                    photoUrl: activeTeam.photoUrl || ''
                                                });
                                                setIsEditingSelectedTeam(true);
                                            }}
                                            className="team-edit-modal__toggle-stats-btn"
                                            title="Edit Team Details"
                                        >
                                            <Edit2 className="w-3.5 h-3.5 team-edit-modal__edit-icon" />
                                        </button>
                                    )}
                                    {onDeleteActiveTeam && (
                                        <button
                                            type="button"
                                            onClick={onDeleteActiveTeam}
                                            className="team-edit-modal__toggle-stats-btn team-edit-modal__delete-btn"
                                            title="Delete Team"
                                            aria-label={`Delete ${activeTeam.name}`}
                                        >
                                            <Trash2 className="w-3.5 h-3.5 team-edit-modal__edit-icon" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        >
            {isEditingSelectedTeam && handleSaveTeamEdit ? (
                <TeamEditForm 
                    editTeamData={editTeamData}
                    setEditTeamData={setEditTeamData}
                    handleSaveTeamEdit={handleSaveTeamEdit}
                    onCancel={() => setIsEditingSelectedTeam && setIsEditingSelectedTeam(false)}
                    onDelete={onDeleteActiveTeam}
                />
            ) : (
                <div className="team-edit-modal__content">
                    <SquadComposition 
                        squad={squad}
                        selectedTeam={activeTeam}
                        realSpent={realSpent}
                        realRemaining={realRemaining}
                        roleCounts={roleCounts}
                    />
                    <AcquiredPlayersList 
                        squad={squad}
                        squadListRef={squadListRef}
                    />
                </div>
            )}
        </Modal>
    );
}
