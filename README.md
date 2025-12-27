# Rotational Dynamics Simulation

A research-grade interactive simulation of rotational dynamics, visualizing torque, angular velocity, and kinetic energy.

> **Note**: This project was created as a fun project by a **1st Semester Student**. The UI design is **AI-assisted** to achieve a professional, research-grade aesthetic.

## Features

-   **Interactive Dashboard**: Control Torque ($\tau$), Moment of Inertia ($I$), Radius ($r$), and Time Step ($dt$).
-   **Real-Time Visualization**:
    -   Rotating body with angular position tracking.
    -   Scientific coordinate grid.
    -   Live data readouts for Angular Velocity ($\omega$) and Linear Speed ($v$).
-   **Data Analysis**:
    -   Dynamic charts for Angular Velocity, Angular Position, and Kinetic Energy.
    -   Time jump functionality to inspect specific moments.

## Tech Stack

-   **HTML5 & CSS3**: Custom "Research Lab" light theme.
-   **JavaScript (ES6+)**: Physics engine and Canvas rendering.
-   **Chart.js**: Real-time data plotting.

## How to Run

1.  Clone the repository:
    ```bash
    git clone https://github.com/IITian-Punit25/rotational-motion-simulation.git
    ```
2.  Navigate to the project directory:
    ```bash
    cd rotational-motion-simulation
    ```
3.  Open `index.html` in any modern web browser.

## Physics Concepts

The simulation demonstrates:
-   **Angular Acceleration**: $\alpha = \tau / I$
-   **Angular Velocity**: $\omega = \omega_0 + \alpha t$
-   **Angular Position**: $\theta = \theta_0 + \omega_0 t + 0.5 \alpha t^2$
-   **Kinetic Energy**: $K = 0.5 I \omega^2$

## License

This project is open-source and available under the MIT License.
