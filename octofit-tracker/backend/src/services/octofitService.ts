import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string'
    || !mongoose.isValidObjectId(userId)
    || typeof teamId !== 'string'
    || !mongoose.isValidObjectId(teamId)
    || typeof type !== 'string'
    || type.trim().length === 0
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes <= 0
  ) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);

  if (!user || !team) {
    throw Object.assign(new Error('User or team not found'), { status: 404 });
  }

  const points = minutes;
  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  if (!_input || typeof _input !== 'object') {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const { name, mascot, members } = _input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };

  if (
    typeof name !== 'string'
    || name.trim().length === 0
    || typeof mascot !== 'string'
    || mascot.trim().length === 0
  ) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const memberIds = members === undefined ? [] : members;
  if (
    !Array.isArray(memberIds)
    || memberIds.some((memberId) => typeof memberId !== 'string' || !mongoose.isValidObjectId(memberId))
  ) {
    throw Object.assign(new Error('Invalid team members'), { status: 400 });
  }

  const uniqueMemberIds = [...new Set(memberIds)];
  const existingUsers = await User.find({ _id: { $in: uniqueMemberIds } }).select('_id').lean();
  if (existingUsers.length !== uniqueMemberIds.length) {
    throw Object.assign(new Error('One or more team members not found'), { status: 404 });
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: uniqueMemberIds,
  });

  await User.updateMany(
    { _id: { $in: uniqueMemberIds } },
    { $set: { team: team._id } },
  );

  return team;
}

export async function getLeaderboard() {
  const activities = await Activity.find()
    .populate<{ team: { _id: mongoose.Types.ObjectId; name: string } }>('team', 'name')
    .lean();

  const totals = new Map<string, { teamName: string; totalPoints: number }>();

  for (const activity of activities) {
    if (!activity.team) continue;
    const teamId = activity.team._id.toString();
    const current = totals.get(teamId) ?? { teamName: activity.team.name, totalPoints: 0 };
    current.totalPoints += activity.points;
    totals.set(teamId, current);
  }

  return [...totals.values()]
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const activities = await Activity.find({ user: user._id }).lean();
  const typeCounts = new Map<string, number>();
  for (const activity of activities) {
    const normalizedType = activity.type.toLowerCase();
    typeCounts.set(normalizedType, (typeCounts.get(normalizedType) ?? 0) + 1);
  }

  const mostFrequentType = [...typeCounts.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))[0]?.[0];
  const preferredFocus = (() => {
    if (mostFrequentType === 'run' || mostFrequentType === 'cycle' || mostFrequentType === 'cardio') return 'endurance';
    if (mostFrequentType === 'strength' || mostFrequentType === 'weightlifting') return 'strength';
    if (mostFrequentType === 'walk') return 'mobility';
    if (typeof user.fitnessGoal === 'string' && user.fitnessGoal.trim()) return user.fitnessGoal.toLowerCase();
    return '';
  })();

  const workouts = await Workout.find().lean();
  const matching = workouts.filter((workout) => workout.focus.toLowerCase() === preferredFocus);
  const ordered = [...matching, ...workouts.filter((workout) => workout.focus.toLowerCase() !== preferredFocus)];

  return ordered.map((workout) => {
    const reason = mostFrequentType
      ? `Matched to ${mostFrequentType} activity and ${workout.focus} focus`
      : `Matched to ${workout.focus} fitness goal`;
    return { ...workout, reason };
  });
}

export { User };
