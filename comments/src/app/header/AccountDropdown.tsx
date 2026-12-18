import { Dropdown } from "react-bootstrap";
import { loginAndReturn } from "@802tools/common";
import { resetStore, persistor, selectUser, setUser } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import pkg from "@/../../package.json" with { type: "json" };

export function AccountDropdown({ className }: { className?: string }) {
	const dispatch = useAppDispatch();
	const user = useAppSelector(selectUser);
	const reload = async () => {
		dispatch(resetStore());
		dispatch(setUser(user));
		await persistor.flush();
		window.location.reload();
	};

	return (
		<Dropdown id="account-dropdown" className={className}>
			<Dropdown.Toggle
				variant="outline-secondary"
				id="account-dropdown-toggle"
				aria-label={`${user.Name} (${user.SAPIN})`}
				title={`${user.Name} (${user.SAPIN})`}
			>
				<span className="account-toggle-label">{`${user.Name} (${user.SAPIN})`}</span>
				<i className="account-toggle-icon bi-person" aria-hidden="true" />
			</Dropdown.Toggle>
			<Dropdown.Menu align="end">
				<Dropdown.ItemText className="account-entry">{`${user.Name} (${user.SAPIN})`}</Dropdown.ItemText>
				<Dropdown.ItemText>{user.Email}</Dropdown.ItemText>
				<Dropdown.ItemText>
					{pkg.name}:&nbsp;{pkg.version}
				</Dropdown.ItemText>
				<Dropdown.Divider />
				<Dropdown.Item onClick={reload}>Clear and Reload</Dropdown.Item>
				<Dropdown.Item onClick={loginAndReturn}>Sign Out</Dropdown.Item>
			</Dropdown.Menu>
		</Dropdown>
	);
}
