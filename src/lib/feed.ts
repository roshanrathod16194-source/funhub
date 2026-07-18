import { supabase, type Post, type Profile, type Story, type Reel, type Message, type Notification } from './supabase';
import { stockImage, stockReel } from './utils';

export async function fetchProfileById(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return data as Profile;
}

export async function fetchProfileByUsername(username: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username.toLowerCase())
    .maybeSingle();
  if (error || !data) return null;
  return data as Profile;
}

export async function fetchFeedPosts(currentUserId: string, interests: string[] | null): Promise<Post[]> {
  const { data: follows } = await supabase
    .from('follows')
    .select('followee_id')
    .eq('follower_id', currentUserId);
  const ids = (follows ?? []).map((f) => f.followee_id);
  ids.push(currentUserId);

  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .in('user_id', ids)
    .order('created_at', { ascending: false })
    .limit(80);
  if (error || !data) return [];

  const posts = data as Post[];
  if (posts.length === 0) return [];

  const profileIds = Array.from(new Set(posts.map((p) => p.user_id)));
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', profileIds);
  const profileMap = new Map<string, Profile>((profiles ?? []).map((p) => [p.id, p as Profile]));

  const postIds = posts.map((p) => p.id);
  const { data: likes } = await supabase
    .from('likes')
    .select('post_id, user_id')
    .in('post_id', postIds);
  const likeMap = new Map<string, { user_id: string }[]>();
  for (const l of likes ?? []) {
    const arr = likeMap.get(l.post_id) ?? [];
    arr.push({ user_id: l.user_id });
    likeMap.set(l.post_id, arr);
  }

  const enriched = posts.map((p) => ({
    ...p,
    profile: profileMap.get(p.user_id) ?? undefined,
    likes: likeMap.get(p.id) ?? [],
    like_count: likeMap.get(p.id)?.length ?? 0,
    liked_by_me: (likeMap.get(p.id) ?? []).some((l) => l.user_id === currentUserId),
  })) as Post[];

  if (interests && interests.length > 0) {
    const interestSet = new Set(interests);
    enriched.sort((a, b) => {
      const ai = a.category && interestSet.has(a.category) ? 0 : 1;
      const bi = b.category && interestSet.has(b.category) ? 0 : 1;
      if (ai !== bi) return ai - bi;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }

  return enriched;
}

export async function fetchExplorePosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(60);
  if (error || !data) return [];
  return data as Post[];
}

export async function fetchProfilePosts(userId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as Post[];
}

export async function fetchProfileReels(userId: string): Promise<Reel[]> {
  const { data, error } = await supabase
    .from('reels')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as Reel[];
}

export async function fetchStories(_currentUserId: string): Promise<Story[]> {
  const { data, error } = await supabase
    .from('stories')
    .select('*')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  const stories = data as Story[];
  const profileIds = Array.from(new Set(stories.map((s) => s.user_id)));
  if (profileIds.length === 0) return [];
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', profileIds);
  const profileMap = new Map<string, Profile>((profiles ?? []).map((p) => [p.id, p as Profile]));
  return stories.map((s) => ({ ...s, profile: profileMap.get(s.user_id) }));
}

export async function fetchReels(): Promise<Reel[]> {
  const { data, error } = await supabase
    .from('reels')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(40);
  if (error || !data) return [];
  const reels = data as Reel[];
  const profileIds = Array.from(new Set(reels.map((r) => r.user_id)));
  if (profileIds.length === 0) return [];
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', profileIds);
  const profileMap = new Map<string, Profile>((profiles ?? []).map((p) => [p.id, p as Profile]));
  return reels.map((r) => ({ ...r, profile: profileMap.get(r.user_id) }));
}

export async function fetchComments(postId: string): Promise<Array<import('./supabase').Comment>> {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  const comments = data as Array<import('./supabase').Comment>;
  const profileIds = Array.from(new Set(comments.map((c) => c.user_id)));
  if (profileIds.length === 0) return comments;
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', profileIds);
  const profileMap = new Map<string, Profile>((profiles ?? []).map((p) => [p.id, p as Profile]));
  return comments.map((c) => ({ ...c, profile: profileMap.get(c.user_id) }));
}

export async function toggleLike(postId: string, userId: string, liked: boolean, postOwner: string) {
  if (liked) {
    await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', userId);
  } else {
    await supabase.from('likes').insert({ post_id: postId, user_id: userId });
    if (postOwner !== userId) {
      await supabase.from('notifications').insert({
        user_id: postOwner,
        actor_id: userId,
        type: 'like',
        post_id: postId,
        text: 'liked your post',
      });
    }
  }
}

export async function toggleReelLike(reelId: string, userId: string, liked: boolean, _reelOwner: string) {
  if (liked) {
    await supabase.from('reel_likes').delete().eq('reel_id', reelId).eq('user_id', userId);
  } else {
    await supabase.from('reel_likes').insert({ reel_id: reelId, user_id: userId });
  }
}

export async function addComment(postId: string, userId: string, text: string, postOwner: string) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: userId, text })
    .select('*')
    .single();
  if (error || !data) return null;
  if (postOwner !== userId) {
    await supabase.from('notifications').insert({
      user_id: postOwner,
      actor_id: userId,
      type: 'comment',
      post_id: postId,
      text,
    });
  }
  return data;
}

export async function fetchFollowStats(userId: string) {
  const { count: followers } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('followee_id', userId);
  const { count: following } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('follower_id', userId);
  return { followers: followers ?? 0, following: following ?? 0 };
}

export async function isFollowing(followerId: string, followeeId: string): Promise<boolean> {
  const { data } = await supabase
    .from('follows')
    .select('follower_id')
    .eq('follower_id', followerId)
    .eq('followee_id', followeeId)
    .maybeSingle();
  return !!data;
}

export async function toggleFollow(followerId: string, followeeId: string, following: boolean) {
  if (following) {
    await supabase.from('follows').delete().eq('follower_id', followerId).eq('followee_id', followeeId);
  } else {
    await supabase.from('follows').insert({ follower_id: followerId, followee_id: followeeId });
    await supabase.from('notifications').insert({
      user_id: followeeId,
      actor_id: followerId,
      type: 'follow',
      text: 'started following you',
    });
  }
}

export async function fetchConversations(userId: string) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  const messages = data as Message[];
  const byUser = new Map<string, Message>();
  for (const m of messages) {
    const other = m.sender_id === userId ? m.recipient_id : m.sender_id;
    if (!byUser.has(other)) byUser.set(other, m);
  }
  const otherIds = Array.from(byUser.keys());
  if (otherIds.length === 0) return [];
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', otherIds);
  const profileMap = new Map<string, Profile>((profiles ?? []).map((p) => [p.id, p as Profile]));
  return otherIds.map((id) => ({ profile: profileMap.get(id), last: byUser.get(id)! }));
}

export async function fetchMessages(userId: string, otherId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${userId},recipient_id.eq.${otherId}),and(sender_id.eq.${otherId},recipient_id.eq.${userId})`)
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  return data as Message[];
}

export async function sendMessage(senderId: string, recipientId: string, text: string) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ sender_id: senderId, recipient_id: recipientId, text })
    .select('*')
    .single();
  if (error || !data) return null;
  await supabase.from('notifications').insert({
    user_id: recipientId,
    actor_id: senderId,
    type: 'message',
    text,
  });
  return data;
}

export async function fetchNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error || !data) return [];
  const notifs = data as Notification[];
  const actorIds = Array.from(new Set(notifs.map((n) => n.actor_id)));
  if (actorIds.length === 0) return notifs;
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', actorIds);
  const profileMap = new Map<string, Profile>((profiles ?? []).map((p) => [p.id, p as Profile]));
  return notifs.map((n) => ({ ...n, actor: profileMap.get(n.actor_id) }));
}

export async function searchProfiles(query: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
    .limit(20);
  if (error || !data) return [];
  return data as Profile[];
}

// ---- Seed helpers (for demo content) ----
export async function ensureSeedContent(currentUser: Profile) {
  // Create a few demo profiles + posts if the DB is empty
  const { count } = await supabase.from('posts').select('*', { count: 'exact', head: true });
  if ((count ?? 0) > 0) return;

  // We can't create auth.users directly, so seed using current user as author of starter posts
  const posts = Array.from({ length: 6 }).map((_, i) => ({
    user_id: currentUser.id,
    image_url: stockImage(i),
    caption: [
      'Golden hour hits different 🌅',
      'City lights and quiet nights',
      'Found this little corner of the world',
      'Coffee, camera, go',
      'Wandering without a map',
      'The best views are earned',
    ][i],
    location: ['Lisbon', 'Tokyo', 'Marrakech', 'Brooklyn', 'Reykjavik', 'Banff'][i],
    category: ['travel', 'lifestyle', 'travel', 'food', 'travel', 'nature'][i],
  }));
  await supabase.from('posts').insert(posts);

  const reels = Array.from({ length: 2 }).map((_, i) => ({
    user_id: currentUser.id,
    video_url: stockReel(i),
    caption: ['Slow mornings ☕', 'Skatepark sundown'][(i)],
    audio_title: 'Original audio',
    category: ['lifestyle', 'sports'][(i)],
  }));
  await supabase.from('reels').insert(reels);
}
