import { Children, useEffect, useRef, useMemo, isValidElement, cloneElement, useState } from "react";
import { Navbar, Nav, NavDropdown } from "react-bootstrap";
import clsx from "clsx";
import { Breadcrumbs } from "./Breadcrumbs";

import "./Menu.css";

export function Menu({ appName, children }: { appName: string; children?: React.ReactNode }) {
	const navRef = useRef<HTMLDivElement>(null);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const childItems = useMemo(
		() =>
			Children.toArray(children).filter((child): child is React.ReactElement<{ className?: string }> =>
				isValidElement<{ className?: string }>(child)
			),
		[children]
	);
	const [visMap, setVisMap] = useState<boolean[]>(() => childItems.map(() => true));

	useEffect(() => {
		function handleIntersection(entries: IntersectionObserverEntry[]) {
			entries.forEach((entry) => {
				const target = entry.target;
				const parent = target.parentElement;
				if (target instanceof HTMLElement && parent) {
					const index = Array.from(parent.children).indexOf(target);
					if (index >= 0) {
						setVisMap((state) => {
							const newState = [...state];
							newState[index] = entry.isIntersecting;
							return newState;
						});
					}
				}
			});
		}
		const root = navRef.current;
		if (!root) {
			return;
		}
		const children = Array.from(root.children);
		setVisMap(childItems.map(() => true));
		const observer = new IntersectionObserver(handleIntersection, {
			root,
			threshold: 1
		});
		children.forEach((child) => {
			observer.observe(child);
		});
		return () => {
			observer.disconnect();
		};
	}, [childItems]);

	const items = useMemo(() => {
		return childItems.map((child, index) => {
			const className = clsx(child.props.className, { ["overflow"]: !visMap[index] });
			return cloneElement(child, { className });
		});
	}, [childItems, visMap]);

	return (
		<Navbar className="menu-navbar">
			<Breadcrumbs appName={appName} />
			<Nav variant="underline" ref={navRef} className="menu-main-nav">
				{items}
			</Nav>
			<NavDropdown
				title={
					<span title="More menu items">
						<i className="bi-three-dots" aria-hidden="true" />
						<span className="visually-hidden">More menu items</span>
					</span>
				}
				id="menu-overflow-dropdown"
				align="end"
				className="menu-overflow-dropdown"
				renderMenuOnMount
				show={dropdownOpen}
				onToggle={setDropdownOpen}
			>
				<Nav variant="underline" className="menu-overflow-nav" onClick={() => setDropdownOpen(false)}>
					{items}
				</Nav>
			</NavDropdown>
		</Navbar>
	);
}
