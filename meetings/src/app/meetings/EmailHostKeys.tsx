import { useCallback, useState } from "react";
import { Form, Tab, Tabs, Container, Alert, Dropdown } from "react-bootstrap";

import { useEmailHostKey } from "@/hooks/emailHostKeys";
import { SubmitCancelRow } from "@/components/SubmitCancelRow";

import "./EmailHostKeys.css";

/** Helper functions to maintain a list of IDs */
function useSelectIds() {
	const [ids, setIds] = useState<string[]>([]);

	const addId = useCallback(
		(value: string) => setIds((ids) => (ids.includes(value) ? ids : [...ids, value])),
		[setIds]
	);

	const removeId = useCallback((value: string) => setIds((ids) => ids.filter((id) => id !== value)), [setIds]);

	const hasId = useCallback((value: string) => ids.includes(value), [ids]);

	return [ids, addId, removeId, hasId] as const;
}

function EmailHostKeysForm({ close }: { close: () => void }) {
	const [selectedGroupIds, addGroupId, removeGroupId, hasGroupId] = useSelectIds();
	const { groupIds, getGroupEmailBody, getGroupLabel, sendGroupEmails } = useEmailHostKey();
	const [busy, setBusy] = useState(false);

	function onChangeGroupId(e: React.ChangeEvent<HTMLInputElement>) {
		if (e.target.checked) addGroupId(e.target.value);
		else removeGroupId(e.target.value);
	}

	async function onSubmit(e: React.ChangeEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		await sendGroupEmails(selectedGroupIds);
		setBusy(false);
		close();
	}

	function tabTitle(id: string) {
		return (
			<div key={id} style={{ display: "flex", alignItems: "center" }}>
				<Form.Check
					id={"select-" + id}
					value={id}
					onChange={onChangeGroupId}
					checked={hasGroupId(id)}
					label={getGroupLabel(id)}
				/>
			</div>
		);
	}

	return (
		<Form
			onSubmit={onSubmit}
			style={{ minWidth: "900px", maxHeight: "80vh", overflow: "auto" }}
			className="meetings-email p-3"
		>
			<Alert variant="info">Select subgroups to receive host keys</Alert>
			<Tabs defaultActiveKey={groupIds[0]}>
				{groupIds.map((groupId) => {
					return (
						<Tab key={groupId} eventKey={groupId} title={tabTitle(groupId)}>
							<Container
								className="mt-3 mb-3"
								dangerouslySetInnerHTML={{
									__html: getGroupEmailBody(groupId)
								}}
							/>
						</Tab>
					);
				})}
			</Tabs>
			<SubmitCancelRow submitLabel="Send" cancel={close} disabled={selectedGroupIds.length === 0} busy={busy} />
		</Form>
	);
}

export function EmailHostKeys({ disabled }: { disabled?: boolean }) {
	const [show, setShow] = useState(false);

	return (
		<Dropdown show={show} onToggle={() => setShow(!show)}>
			<Dropdown.Toggle
				variant="outline-secondary"
				title="Email host keys"
				aria-label="Email host keys"
				disabled={disabled}
				className="bi-send"
			>
				<span className="d-none-narrow">{" Email host keys"}</span>
			</Dropdown.Toggle>
			<Dropdown.Menu>
				<EmailHostKeysForm close={() => setShow(false)} />
			</Dropdown.Menu>
		</Dropdown>
	);
}
