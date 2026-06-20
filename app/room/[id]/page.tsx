"use client";

import ChatForm from "@/components/chat/Form";
import MessageList from "@/components/chat/MessageList";
import Nav from "@/components/chat/Nav";
import UsernameDialog from "@/components/chat/UsernameDialog";
import ServerWakeDialog from "@/components/ServerWakeDialog";
import { WallpaperProvider, useWallpaper } from "@/components/WallpaperProvider";
import { useServerReady } from "@/hooks/use-server-ready";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { initFaviconBadgeReset, setFaviconBadged } from "@/lib/favicon";
import { isTabUnfocused, requestNotificationPermission, showChatNotification } from "@/lib/notifications";
import { playJoinSound, playLeaveSound, playReceiveSound } from "@/lib/sounds";
import type { Message } from "@/lib/types";
import { fetcher, msgId } from "@/lib/utils";
import { useViewportHeight } from "@/hooks/use-viewport-height";
import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

const socket: Socket = io(process.env.NEXT_PUBLIC_BACKEND_URL!);

export default function Room({ params }: { params: { id: string } }) {
	return (
		<WallpaperProvider>
			<RoomChat id={params.id} />
		</WallpaperProvider>
	);
}

function RoomChat({ id }: { id: string }) {
	useViewportHeight();
	const { ready: serverReady, failed: serverFailed, retry: retryServer } = useServerReady();
	const [messages, setMessages] = useState<Message[]>([]);
	const [typingUsers, setTypingUsers] = useState<{ name: string; id: number }[]>([]);
	const [usersTypyingHint, setUsersTypyingHint] = useState<string>("");
	const [showNameDialog, setShowNameDialog] = useState(true);
	const [userName, setUserName] = useState("");
	const [joined, setJoined] = useState(false);
	const { toast } = useToast();
	const { wallpaper } = useWallpaper();
	const scrollRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
		}
	}, [messages]);

	const joinRoom = useCallback(
		async (name: string) => {
			await createRoom(id);
			setUserName(name);
			setShowNameDialog(false);
			setJoined(true);
			setMessages([{ type: "system", msg: "You joined the room", variant: "info", time: Date.now(), id: msgId() }]);
			void requestNotificationPermission();
			socket.emit("new-user", id, name);
		},
		[id]
	);

	useEffect(() => {
		if (!joined) return;

		const cleanupFavicon = initFaviconBadgeReset();

		const onChatMessage = (data: { name: string; message: string }) => {
			setMessages(prev => [...prev, { type: "stranger", name: data.name, msg: data.message, time: Date.now(), id: msgId() }]);
			if (isTabUnfocused()) {
				setFaviconBadged();
				showChatNotification(data.name, data.message, id);
			} else {
				playReceiveSound();
			}
		};
		const onChatTyping = (data: { name: string; id: number }) => {
			setTypingUsers(prev => {
				const user = prev.find(user => user.id === data.id);
				if (!user) return [...prev, { ...data }];
				return prev;
			});
		};
		const onChatStoppedTyping = (data: { name: string; id: number }) => {
			setTypingUsers(prev => prev.filter(user => user.id !== data.id));
		};

		const onUserConnected = (name: string) => {
			setMessages(prev => [...prev, { type: "system", msg: `${name} joined`, variant: "join", time: Date.now(), id: msgId() }]);
			playJoinSound();
			toast({ title: "Someone joined", description: name, variant: "join" });
		};

		const onUserDisconnected = (name: string) => {
			setMessages(prev => [...prev, { type: "system", msg: `${name} left`, variant: "leave", time: Date.now(), id: msgId() }]);
			playLeaveSound();
			toast({ title: "Someone left", description: name, variant: "leave" });
		};

		const onPrevMessages = (messages: Message[]) => {
			// console.log("onPrevMessages", messages);
			setMessages(prev => [...messages, ...prev]);
		};

		socket.on("chat-message", onChatMessage);
		socket.on("chat-typing", onChatTyping);
		socket.on("chat-stopped-typing", onChatStoppedTyping);
		socket.on("user-connected", onUserConnected);
		socket.on("user-disconnected", onUserDisconnected);
		socket.on("prev-messages", onPrevMessages);

		return () => {
			cleanupFavicon?.();
			socket.off("chat-message", onChatMessage);
			socket.off("chat-typing", onChatTyping);
			socket.off("chat-stopped-typing", onChatStoppedTyping);
			socket.off("user-connected", onUserConnected);
			socket.off("user-disconnected", onUserDisconnected);
			socket.off("prev-messages", onPrevMessages);
		};
	}, [joined, toast, id]);

	useEffect(() => {
		if (typingUsers.length) {
			setUsersTypyingHint(typingUsers.map(user => user.name).join(", ") + (typingUsers.length > 1 ? " are" : " is") + " typing...");
		} else {
			setUsersTypyingHint("");
		}
	}, [typingUsers]);

	if (!serverReady) {
		return <ServerWakeDialog open failed={serverFailed} onRetry={retryServer} />;
	}

	return (
		<div className="flex flex-col bg-background" style={{ height: "calc(var(--vh, 1vh) * 100)" }}>
			<UsernameDialog open={showNameDialog} onSubmit={joinRoom} />
			<Nav roomId={id} userName={userName} />

			<div className={cn("relative flex flex-col flex-1 min-h-0", `chat-wp-${wallpaper}`)}>
				{wallpaper === "default" && <div className="chat-bg-pattern" aria-hidden />}
				<div ref={scrollRef} className="relative flex-1 overflow-y-auto chat-area z-10">
					<div className="max-w-chat mx-auto px-3 py-4">
						{messages.length === 0 && joined && (
							<div className="flex flex-col items-center justify-center h-full min-h-[40vh] text-center">
								<p className="text-muted-foreground text-sm">No messages yet. Say hello!</p>
							</div>
						)}
						<MessageList messages={messages} />
					</div>
				</div>

				<div className="relative z-10 shrink-0 px-3 py-2">
					{usersTypyingHint && (
						<div className="flex items-center gap-2 pb-1">
							<span className="inline-block w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
							<span className="text-xs font-mono text-muted-foreground">{usersTypyingHint}</span>
						</div>
					)}
					<ChatForm className="max-w-chat mx-auto" roomName={id} setMessages={setMessages} socket={socket} />
				</div>
			</div>
		</div>
	);
}

const createRoom = async (id: string) => {
	return fetcher({
		url: "/api/room",
		options: {
			headers: { "Content-Type": "application/json" },
			method: "POST",
			body: JSON.stringify({ room: id }),
		},
	});
};
