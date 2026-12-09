const Hackathon = require("../models/Hackathon");
const Team = require("../models/Team");
const TeamChangeRequest = require("../models/TeamChangeRequest");
const User = require("../models/User");
const mongoose = require("mongoose");
const { updateHackathonTeams, chooseTeam } = require("../services/hackathonTeams");

async function listHackathons(req, res) {
    try {
        let query = {};
        if (req.user.role === "organizer") {
            query = { organizerId: req.user.id };
        } else {
            query = { $or: [{ status: "open" }, { "participants.userId": req.user.id }] };
        }

        const hackathons = await Hackathon.find(query).sort({ createdAt: -1 });
        for (const hackathon of hackathons) {
            if (hackathon.status !== "completed" && hackathon.participants.length) {
                await updateHackathonTeams(hackathon);
            }
        }
        const currentUser = await User.findById(req.user.id).select("skill");
        const studentSkill = (currentUser && currentUser.skill || "General").trim().toLowerCase();
        const hackathonIds = hackathons.map(function (hackathon) { return hackathon._id; });
        const teams = await Team.find({ hackathonId: { $in: hackathonIds } });

        res.json(hackathons.map(function (hackathon) {
            const eventTeams = teams.filter(function (team) {
                return String(team.hackathonId) === String(hackathon._id);
            });
            const myTeam = eventTeams.find(function (team) {
                return team.members.some(function (member) {
                    return String(member.userId) === req.user.id;
                });
            });
            const assignedCount = eventTeams.reduce(function (total, team) {
                return total + team.members.length;
            }, 0);
            const assignedStudentIds = new Set(eventTeams.flatMap(function (team) {
                return team.members.map(function (member) { return String(member.userId); });
            }));

            return {
                id: hackathon._id,
                name: hackathon.name,
                description: hackathon.description,
                minTeamSize: hackathon.minTeamSize,
                maxTeamSize: hackathon.maxTeamSize,
                initialTeamCount: hackathon.initialTeamCount || hackathon.minTeamSize || 3,
                requiredSkills: hackathon.requiredSkills,
                prizePool: hackathon.prizePool,
                results: hackathon.results,
                eligible: !hackathon.requiredSkills.length || hackathon.requiredSkills.some(function (skill) {
                    return skill.trim().toLowerCase() === studentSkill;
                }),
                status: hackathon.status,
                participantCount: hackathon.participants.length,
                teamCount: eventTeams.length,
                waitingCount: Math.max(hackathon.participants.length - assignedCount, 0),
                waitingStudents: req.user.role === "organizer"
                    ? hackathon.participants.filter(function (person) { return !assignedStudentIds.has(String(person.userId)); }).map(function (person) {
                        return {
                            id: person.userId,
                            name: person.name,
                            email: person.email,
                            skill: person.skill || "General",
                            removedFromTeam: (hackathon.teamExclusions || []).some(function (entry) { return String(entry.studentId) === String(person.userId); }),
                            previousTeamId: (hackathon.teamExclusions || []).find(function (entry) { return String(entry.studentId) === String(person.userId); })?.fromTeamId
                        };
                    })
                    : [],
                joined: hackathon.participants.some(function (person) {
                    return String(person.userId) === req.user.id;
                }),
                teamName: myTeam ? myTeam.name : null,
                teamMembers: req.user.role === "organizer"
                    ? eventTeams.map(function (team) {
                        return {
                            id: team._id,
                            name: team.name,
                            maxSize: team.maxSize,
                            members: team.members.map(function (member) {
                                return { id: member.userId, email: member.email, name: member.name, skill: member.skill || "General" };
                            })
                        };
                    })
                    : myTeam
                        ? myTeam.members.map(function (member) {
                                return { id: member.userId, email: member.email, name: member.name, skill: member.skill || "General" };
                        })
                        : []
            };
        }));
    } catch (error) {
        res.status(500).json({ message: "Could not load hackathons" });
    }
}

async function getHackathon(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid hackathon ID" });
        const hackathon = await Hackathon.findById(req.params.id);
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });

        const isOrganizerOwner = req.user.role === "organizer" && String(hackathon.organizerId) === req.user.id;
        const isParticipant = hackathon.participants.some(function (person) { return String(person.userId) === req.user.id; });
        if ((req.user.role === "organizer" && !isOrganizerOwner) || (req.user.role === "student" && hackathon.status !== "open" && !isParticipant)) {
            return res.status(404).json({ message: "Hackathon not found" });
        }

        if (hackathon.status !== "completed" && hackathon.participants.length) await updateHackathonTeams(hackathon);
        const teams = await Team.find({ hackathonId: hackathon._id });
        const myTeam = teams.find(function (team) {
            return team.members.some(function (member) { return String(member.userId) === req.user.id; });
        });
        const currentUser = req.user.role === "student" ? await User.findById(req.user.id).select("skill") : null;
        const studentSkill = (currentUser && currentUser.skill || "General").trim().toLowerCase();
        res.json({
            id: hackathon._id,
            name: hackathon.name,
            description: hackathon.description,
            minTeamSize: hackathon.minTeamSize,
            maxTeamSize: hackathon.maxTeamSize,
            initialTeamCount: hackathon.initialTeamCount || hackathon.minTeamSize || 3,
            requiredSkills: hackathon.requiredSkills,
            prizePool: hackathon.prizePool,
            results: hackathon.results,
            eligible: !hackathon.requiredSkills.length || hackathon.requiredSkills.some(function (skill) { return skill.trim().toLowerCase() === studentSkill; }),
            status: hackathon.status,
            participantCount: hackathon.participants.length,
            teamCount: teams.length,
            waitingCount: Math.max(hackathon.participants.length - teams.reduce(function (count, team) { return count + team.members.length; }, 0), 0),
            waitingStudents: isOrganizerOwner
                ? hackathon.participants.filter(function (person) {
                    return !teams.some(function (team) { return team.members.some(function (member) { return String(member.userId) === String(person.userId); }); });
                }).map(function (person) {
                    const exclusion = (hackathon.teamExclusions || []).find(function (entry) { return String(entry.studentId) === String(person.userId); });
                    return { id: person.userId, name: person.name, email: person.email, skill: person.skill || "General", removedFromTeam: Boolean(exclusion), previousTeamId: exclusion && exclusion.fromTeamId };
                })
                : [],
            joined: isParticipant,
            teamName: myTeam ? myTeam.name : null,
            teamMembers: isOrganizerOwner
                ? teams.map(function (team) {
                    return { id: team._id, name: team.name, maxSize: team.maxSize, members: team.members.map(function (member) { return { id: member.userId, email: member.email, name: member.name, skill: member.skill || "General" }; }) };
                })
                : myTeam ? myTeam.members.map(function (member) { return { name: member.name, skill: member.skill || "General" }; }) : []
        });
    } catch (error) {
        res.status(500).json({ message: "Could not get hackathon" });
    }
}

async function createHackathon(req, res) {
    try {
        const body = req.body || {};
        const name = String(body.name || "").trim();
        const description = String(body.description || "").trim();
        const minTeamSize = Number(body.minTeamSize);
        const maxTeamSize = Number(body.maxTeamSize);
        const initialTeamCount = Number(body.initialTeamCount || 3);
        const requiredSkills = Array.isArray(body.requiredSkills)
            ? body.requiredSkills.map(function (skill) { return String(skill).trim(); }).filter(Boolean)
            : [];
        const prizePool = {
            first: body.prizePool && body.prizePool.first !== undefined ? Math.max(0, Number(body.prizePool.first) || 0) : 10000,
            second: body.prizePool && body.prizePool.second !== undefined ? Math.max(0, Number(body.prizePool.second) || 0) : 5000,
            third: body.prizePool && body.prizePool.third !== undefined ? Math.max(0, Number(body.prizePool.third) || 0) : 3000
        };

        if (!name || !description) {
            return res.status(400).json({ message: "Enter a hackathon name and description" });
        }
        if (!Number.isInteger(minTeamSize) || !Number.isInteger(maxTeamSize) || minTeamSize < 2 || maxTeamSize > 10 || maxTeamSize < minTeamSize) {
            return res.status(400).json({ message: "Team sizes must be between 2 and 10, and maximum must be at least minimum" });
        }
        if (!Number.isInteger(initialTeamCount) || initialTeamCount < 1 || initialTeamCount > 20) {
            return res.status(400).json({ message: "Starter teams must be between 1 and 20" });
        }

        const hackathon = await Hackathon.create({
            organizerId: req.user.id,
            name,
            description,
            minTeamSize,
            maxTeamSize,
            initialTeamCount,
            requiredSkills,
            prizePool
        });
        res.status(201).json({ message: "Hackathon created", hackathon });
    } catch (error) {
        res.status(500).json({ message: "Could not create hackathon" });
    }
}

async function updateHackathon(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid hackathon ID" });
        }

        const hackathon = await Hackathon.findOne({ _id: req.params.id, organizerId: req.user.id });
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });
        if (hackathon.status !== "open" || hackathon.participants.length) {
            return res.status(409).json({ message: "A hackathon can only be edited before students join and while registration is open" });
        }

        const body = req.body || {};
        const name = body.name === undefined ? hackathon.name : String(body.name).trim();
        const description = body.description === undefined ? hackathon.description : String(body.description).trim();
        const minTeamSize = body.minTeamSize === undefined ? hackathon.minTeamSize : Number(body.minTeamSize);
        const maxTeamSize = body.maxTeamSize === undefined ? hackathon.maxTeamSize : Number(body.maxTeamSize);
        const initialTeamCount = body.initialTeamCount === undefined ? hackathon.initialTeamCount : Number(body.initialTeamCount);

        if (!name || !description) {
            return res.status(400).json({ message: "Enter a hackathon name and description" });
        }
        if (!Number.isInteger(minTeamSize) || !Number.isInteger(maxTeamSize) || minTeamSize < 2 || maxTeamSize > 10 || maxTeamSize < minTeamSize) {
            return res.status(400).json({ message: "Team sizes must be between 2 and 10, and maximum must be at least minimum" });
        }
        if (!Number.isInteger(initialTeamCount) || initialTeamCount < 1 || initialTeamCount > 20) {
            return res.status(400).json({ message: "Starter teams must be between 1 and 20" });
        }
        if (body.requiredSkills !== undefined && !Array.isArray(body.requiredSkills)) {
            return res.status(400).json({ message: "Required skills must be an array" });
        }

        const prizePool = { ...hackathon.prizePool.toObject() };
        if (body.prizePool !== undefined) {
            if (!body.prizePool || typeof body.prizePool !== "object" || Array.isArray(body.prizePool)) {
                return res.status(400).json({ message: "Prize pool must be an object" });
            }
            for (const place of ["first", "second", "third"]) {
                if (body.prizePool[place] !== undefined) {
                    const amount = Number(body.prizePool[place]);
                    if (!Number.isFinite(amount) || amount < 0) {
                        return res.status(400).json({ message: "Prize amounts must be non-negative numbers" });
                    }
                    prizePool[place] = amount;
                }
            }
        }

        hackathon.name = name;
        hackathon.description = description;
        hackathon.minTeamSize = minTeamSize;
        hackathon.maxTeamSize = maxTeamSize;
        hackathon.initialTeamCount = initialTeamCount;
        if (body.requiredSkills !== undefined) {
            hackathon.requiredSkills = body.requiredSkills.map(function (skill) { return String(skill).trim(); }).filter(Boolean);
        }
        hackathon.prizePool = prizePool;
        await hackathon.save();
        res.json({ message: "Hackathon updated", hackathon });
    } catch (error) {
        res.status(500).json({ message: "Could not update hackathon" });
    }
}

async function deleteHackathon(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid hackathon ID" });
        }

        const hackathon = await Hackathon.findOne({ _id: req.params.id, organizerId: req.user.id });
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });

        const teams = await Team.find({ hackathonId: hackathon._id }).select("_id");
        const teamIds = teams.map(function (team) { return team._id; });
        if (teamIds.length) {
            await TeamChangeRequest.deleteMany({
                $or: [
                    { currentTeamId: { $in: teamIds } },
                    { newTeamId: { $in: teamIds } }
                ]
            });
            await Team.deleteMany({ hackathonId: hackathon._id });
        }

        await hackathon.deleteOne();
        res.json({ message: "Hackathon and its teams deleted" });
    } catch (error) {
        res.status(500).json({ message: "Could not delete hackathon" });
    }
}

async function joinHackathon(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid hackathon ID" });
        const hackathon = await Hackathon.findById(req.params.id);
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });
        if (hackathon.status !== "open") return res.status(409).json({ message: "Registration for this hackathon is closed" });

        const alreadyJoined = hackathon.participants.some(function (person) {
            return String(person.userId) === req.user.id;
        });
        if (alreadyJoined) return res.status(409).json({ message: "You have already joined this hackathon" });

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        const skillMatches = hackathon.requiredSkills.some(function (skill) {
            return skill.trim().toLowerCase() === (user.skill || "General").trim().toLowerCase();
        });
        if (hackathon.requiredSkills.length && !skillMatches) {
            return res.status(400).json({ message: "This hackathon needs these skills: " + hackathon.requiredSkills.join(", ") + ". Update your profile skill if it matches." });
        }

        hackathon.participants.push({
            userId: user._id,
            name: user.firstName + " " + user.lastName,
            email: user.email,
            skill: user.skill || "General"
        });
        await hackathon.save();

        const assignment = await updateHackathonTeams(hackathon);
        const team = await Team.findOne({ hackathonId: hackathon._id, "members.userId": user._id });
        res.status(201).json({
            message: team ? "You joined and were assigned to " + team.name : "You joined. Your team is being prepared.",
            teamName: team ? team.name : null,
            participantCount: hackathon.participants.length,
            ...assignment
        });
    } catch (error) {
        res.status(500).json({ message: "Could not join hackathon" });
    }
}

async function updateHackathonStatus(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid hackathon ID" });
        if (!["open", "closed"].includes((req.body || {}).status)) {
            return res.status(400).json({ message: "Status must be open or closed" });
        }
        const hackathon = await Hackathon.findOne({ _id: req.params.id, organizerId: req.user.id });
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });
        hackathon.status = req.body.status;
        await hackathon.save();
        res.json({ message: "Hackathon registration is now " + hackathon.status, status: hackathon.status });
    } catch (error) {
        res.status(500).json({ message: "Could not update hackathon" });
    }
}

async function saveHackathonResults(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid hackathon ID" });
        const hackathon = await Hackathon.findOne({ _id: req.params.id, organizerId: req.user.id });
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });
        if (hackathon.status === "open") return res.status(409).json({ message: "Close registration before declaring winners" });

        const selections = Array.isArray((req.body || {}).winners) ? req.body.winners : [];
        if (!selections[0] || !selections[0].teamId) {
            return res.status(400).json({ message: "Select a first place team" });
        }
        const teams = await Team.find({ hackathonId: hackathon._id });
        const results = [];
        const usedTeams = new Set();
        for (let rank = 1; rank <= 3; rank += 1) {
            const selectedId = selections[rank - 1] && selections[rank - 1].teamId;
            if (!selectedId) continue;
            if (!mongoose.isValidObjectId(selectedId) || usedTeams.has(String(selectedId))) {
                return res.status(400).json({ message: "Choose a different valid team for each prize place" });
            }
            const team = teams.find(function (item) { return String(item._id) === String(selectedId); });
            if (!team) return res.status(400).json({ message: "Selected team does not belong to this hackathon" });
            usedTeams.add(String(selectedId));
            results.push({
                rank,
                teamId: team._id,
                teamName: team.name,
                prizeAmount: hackathon.prizePool[["first", "second", "third"][rank - 1]],
                members: team.members.map(function (member) { return { name: member.name, skill: member.skill || "General" }; })
            });
        }
        if (!results.length) return res.status(400).json({ message: "Select at least one winning team" });
        hackathon.results = results;
        hackathon.status = "completed";
        await hackathon.save();
        res.json({ message: "Winners saved and hackathon completed", results: hackathon.results });
    } catch (error) {
        res.status(500).json({ message: "Could not save hackathon results" });
    }
}

async function removeStudentFromHackathonTeam(req, res) {
    try {
        const { id, teamId, studentId } = req.params;
        if (![id, teamId, studentId].every(mongoose.isValidObjectId)) {
            return res.status(400).json({ message: "Invalid hackathon, team, or student ID" });
        }
        const hackathon = await Hackathon.findOne({ _id: id, organizerId: req.user.id });
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });
        if (hackathon.status === "completed") return res.status(409).json({ message: "Completed hackathon teams cannot be changed" });
        const participant = hackathon.participants.find(function (person) { return String(person.userId) === studentId; });
        if (!participant) return res.status(404).json({ message: "Student is not registered for this hackathon" });
        const team = await Team.findOne({ _id: teamId, hackathonId: hackathon._id });
        if (!team) return res.status(404).json({ message: "Team not found in this hackathon" });
        const isMember = team.members.some(function (member) { return String(member.userId) === studentId; });
        if (!isMember) return res.status(404).json({ message: "Student is not a member of this team" });

        team.members = team.members.filter(function (member) { return String(member.userId) !== studentId; });
        await team.save();
        hackathon.teamExclusions = (hackathon.teamExclusions || []).filter(function (entry) {
            return String(entry.studentId) !== studentId;
        });
        hackathon.teamExclusions.push({ studentId: participant.userId, fromTeamId: team._id });
        await TeamChangeRequest.deleteMany({
            studentId,
            $or: [{ currentTeamId: team._id }, { newTeamId: team._id }]
        });
        await hackathon.save();
        res.json({ message: participant.name + " was removed from " + team.name + " and is still registered for the hackathon" });
    } catch (error) {
        res.status(500).json({ message: "Could not remove student from this team" });
    }
}

async function reassignHackathonParticipant(req, res) {
    try {
        const { id, studentId } = req.params;
        if (![id, studentId].every(mongoose.isValidObjectId)) return res.status(400).json({ message: "Invalid hackathon or student ID" });
        const hackathon = await Hackathon.findOne({ _id: id, organizerId: req.user.id });
        if (!hackathon) return res.status(404).json({ message: "Hackathon not found" });
        if (hackathon.status === "completed") return res.status(409).json({ message: "Completed hackathon teams cannot be changed" });
        const participant = hackathon.participants.find(function (person) { return String(person.userId) === studentId; });
        if (!participant) return res.status(404).json({ message: "Student is not registered for this hackathon" });
        const exclusion = (hackathon.teamExclusions || []).find(function (entry) { return String(entry.studentId) === studentId; });
        if (!exclusion) return res.status(409).json({ message: "Student is not waiting for team reassignment" });
        const teams = await Team.find({ hackathonId: hackathon._id, _id: { $ne: exclusion.fromTeamId } }).sort({ createdAt: 1 });
        let assignedTeam = chooseTeam(teams, participant.skill);
        if (!assignedTeam) {
            assignedTeam = await Team.create({
                hackathonId: hackathon._id,
                name: "Team " + (await Team.countDocuments({ hackathonId: hackathon._id }) + 1),
                maxSize: hackathon.maxTeamSize,
                members: []
            });
        }
        assignedTeam.members.push({ userId: participant.userId, name: participant.name, email: participant.email, skill: participant.skill });
        await assignedTeam.save();
        hackathon.teamExclusions = hackathon.teamExclusions.filter(function (entry) { return String(entry.studentId) !== studentId; });
        await hackathon.save();
        res.json({ message: participant.name + " was reassigned to " + assignedTeam.name, team: assignedTeam });
    } catch (error) {
        res.status(500).json({ message: "Could not reassign student" });
    }
}

module.exports = { listHackathons, getHackathon, createHackathon, updateHackathon, deleteHackathon, joinHackathon, updateHackathonStatus, saveHackathonResults, removeStudentFromHackathonTeam, reassignHackathonParticipant };
