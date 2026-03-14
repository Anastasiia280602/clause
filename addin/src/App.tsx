import {
	Button,
	Card,
	Input,
	Text,
	makeStyles,
	tokens,
} from "@fluentui/react-components";
import { SendRegular } from "@fluentui/react-icons";
import { useState } from "react";
import "./App.css";

const useStyles = makeStyles({
	header: {
		display: "flex",
		alignItems: "center",
		gap: "8px",
		padding: "12px 16px",
		borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
		backgroundColor: tokens.colorNeutralBackground1,
	},
	logo: {
		width: "24px",
		height: "24px",
		borderRadius: "4px",
		backgroundColor: tokens.colorBrandBackground,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		color: tokens.colorNeutralForegroundOnBrand,
		fontSize: "12px",
		fontWeight: 700,
	},
	messageList: {
		flex: 1,
		overflowY: "auto",
		padding: "12px",
		display: "flex",
		flexDirection: "column",
		gap: "8px",
	},
	userMessage: {
		alignSelf: "flex-end",
		maxWidth: "85%",
		padding: "8px 12px",
		backgroundColor: tokens.colorBrandBackground,
		color: tokens.colorNeutralForegroundOnBrand,
		borderRadius: "12px 12px 4px 12px",
	},
	assistantMessage: {
		alignSelf: "flex-start",
		maxWidth: "85%",
		padding: "8px 12px",
	},
	inputArea: {
		display: "flex",
		gap: "8px",
		padding: "12px",
		borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
		backgroundColor: tokens.colorNeutralBackground1,
	},
});

interface Message {
	role: "user" | "assistant";
	content: string;
}

const initialMessages: Message[] = [
	{ role: "user", content: "Проверь реквизиты в документе" },
	{
		role: "assistant",
		content:
			"Проверил реквизиты в разделе 8.4 договора.\n\n**ИНН 2722010548** — корректен, контрольная сумма верная\n**КПП 272201001** — формат корректен",
	},
];

function formatContent(text: string) {
	const parts = text.split(/(\*\*[^*]+\*\*)/g);
	return parts.map((part, i) => {
		if (part.startsWith("**") && part.endsWith("**")) {
			return (
				<Text key={i} weight="bold">
					{part.slice(2, -2)}
				</Text>
			);
		}
		return <span key={i}>{part}</span>;
	});
}

export function App() {
	const styles = useStyles();
	const [messages] = useState<Message[]>(initialMessages);
	const [input, setInput] = useState("");

	return (
		<div className="chat-container">
			<div className={styles.header}>
				<div className={styles.logo}>C</div>
				<Text weight="semibold" size={400}>
					Clause
				</Text>
			</div>

			<div className={styles.messageList}>
				{messages.map((msg, i) =>
					msg.role === "user" ? (
						<div key={i} className={styles.userMessage}>
							<Text style={{ color: "inherit" }}>{msg.content}</Text>
						</div>
					) : (
						<Card key={i} className={styles.assistantMessage} size="small">
							<Text style={{ whiteSpace: "pre-line" }}>
								{formatContent(msg.content)}
							</Text>
						</Card>
					),
				)}
			</div>

			<div className={styles.inputArea}>
				<Input
					style={{ flex: 1 }}
					placeholder="Задайте вопрос..."
					value={input}
					onChange={(_, data) => setInput(data.value)}
				/>
				<Button
					appearance="primary"
					icon={<SendRegular />}
					disabled={!input.trim()}
				/>
			</div>
		</div>
	);
}
