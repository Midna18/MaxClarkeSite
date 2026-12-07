#include <iostream> //needed for console IO handling
#include <string>   //needed for string storage and printing
#include <cstdlib>  //needed for random number generation
#include <ctime>    //needed for random number generation
#include <vector>   //needed for random color selection

using namespace std;


class board
{
private:
    //true if player 1 turn, false if player 2 turn
    bool playerGO = true;

    //the current turn number
    int turn = 0;

    //game board data
    int numGreen = 3;
    int numYellow = 7;
    int numOrange = 5;

    int gameOver = 0; //0 if ongoing game, 1 if player 1 wins, 2 if player 2 wins

    /*
    void display()

    makes a basic text gui of the current board state
    */
    void display(){
        int numGreenPrinted = 0;
        int numYellowPrinted = 0;
        int numOrangePrinted = 0;

        cout << "\033[37m-----------" << endl;

        //top line
        cout << "     ";
        if (numGreen > 2)
        {
            cout << "\033[32mX";
            numGreenPrinted++;
        }
        cout << "     " << endl;

        //2nd line
        cout << "    ";
        while (numGreenPrinted < numGreen)
        {
            cout << "\033[32mX ";
            numGreenPrinted++;
        }
        cout << "    " << endl;

        //3rd line
        cout << "   ";
        while (numYellowPrinted < numYellow - 4)
        {
            cout << "\033[33mX ";
            numYellowPrinted++;
        }
        cout << "   " << endl;

        //4th line
        cout << "  ";
        while (numYellowPrinted < numYellow)
        {
            cout << "\033[33mX ";
            numYellowPrinted++;
        }
        cout << "  " << endl;

        //5th line
        cout << " ";
        while (numOrangePrinted < numOrange)
        {
            cout << "\033[31mX ";
            numOrangePrinted++;
        }
        cout << " " << endl;

        cout << "\033[37m-----------" << endl;
    }

    /*
    void playerTurn()

    a turn algorithm that prompts the user for a move to play
    */
    void playerTurn(){
        int* numberOfSelectedColor; 

        cout << "Player " << (playerGO ? "one" : "two") << "'s turn!" << endl;
        display();

        bool success = false;
        while (!success)    //continue asking until a valid answer is given
        {
            cout << "Which color would you like to take from? [(G)reen, (Y)ellow, (O)range]" << endl;
        
            string selection;
            cin >> selection;
            
            bool valid;
            
            if (selection == "G")
            {
                numberOfSelectedColor = &numGreen;
                valid = true;
            }
            if (selection == "Y")
            {
                numberOfSelectedColor = &numYellow;
                valid = true;
            }
            if (selection == "O")
            {
                numberOfSelectedColor = &numOrange;
                valid = true;
            }
            
            if (valid)
            {
                cout << "How many pieces would you like to take?" << endl;
                int num;
                cin >> num;
    
                if (num <= *numberOfSelectedColor && num > 0)
                {
                    *numberOfSelectedColor -= num;
                    success = true;
                }else{
                    cout << "Wrong!" << endl;   //sends back to color selection if invalid number selected
                }
            } else{
                cout << "Please enter G Y or O!" << endl;
            } 
        }
    }


    /*
    void smarterCpuTurn()

    a turn algorithm that plays optimally
    uses Bouton's Nim-sum algorithm to always win if going first or after a misplay

    The nim-sum algorithm works as follows:
        - the binary digital XOR is the technical name for the nim-sum operation. 
            - one property of this operation is as follows:
                - a ^ b = x, if x != 0, a > (a ^ x), so (a - (a ^ x)) ^ b = 0 
            - another property is that if a nim-sum equals zero, any change to either operator will make it non-zero
        - Our goal is to ensure that the nim-sum of all three piles is zero after each of our turns
            - this is because the final winning position of Nim is when we have forced the opponent into the situation where there are two piles left, each with equal size
                - this is a guaranteed win because no matter what move the opponent makes, we can make the same move on the other pile, gradually decreasing both until we take the last piece
                - because this position has a nim-sum of 0, it can only be reached from a position that does not have a nim-sum of 0
                    - therefore, if the opponent always has a position with nim-sum 0, they cannot win    
    */
    void smarterCpuTurn(){
        int nimS = numGreen ^ numYellow ^ numOrange;    //^ is the digital XOR operator. It performs XOR on each binary digit of two ints, producing another int

        if (nimS == 0) //plays random moves if not in a position to win
        {
            cpuTurn(); 
        }else{
            display();

            string color;
            int numberToRemove;

            if (numGreen > (numGreen ^ nimS)) //I spent about 1.5 hours debugging this just to realize I need parentheses around numGreen ^ nimS ...
            {
                color = "green";
                numberToRemove = numGreen - (numGreen ^ nimS);
                numGreen -= numberToRemove;
            }else if (numYellow > (numYellow ^ nimS))
            {
                color = "yellow";
                numberToRemove = numYellow - (numYellow ^ nimS);
                numYellow -= numberToRemove;
            }else if (numOrange > (numOrange ^ nimS))
            {
                color = "orange";
                numberToRemove = numOrange - (numOrange ^ nimS);
                numOrange -= numberToRemove;
            }else{
                cout << "what" << endl;
            }
            
            cout << "CPU takes " << numberToRemove << " " << color << "!" << endl;
        }
    }

    /*
    void cpuTurn()

    a turn algorithm for a completely random move
    */
    void cpuTurn(){
        display();
        vector<string> validColors;
        if (numGreen != 0)
        {
            validColors.push_back("green");
        }
        if (numYellow != 0)
        {
            validColors.push_back("yellow");
        }
        if (numOrange != 0)
        {
            validColors.push_back("orange");
        }
        string color = validColors[rand() % validColors.size()];    //take a random valid color

        int number;
        if (color == "green")
        {
            number = rand() % (numGreen) + 1;
            numGreen -= number;
        }
        if (color == "yellow")
        {
            number = rand() % (numYellow) + 1;
            numYellow -= number;
        }
        if (color == "orange")
        {
            number = rand() % (numOrange) + 1;
            numOrange -= number;
        }

        cout << "CPU takes " << number << " " << color << "!" << endl;
    }

    /*
    void checkWin()

    checks if a player has won the game and updates game data accordingly
    */
    void checkWin(){
        if (numGreen == 0 && numYellow == 0 && numOrange == 0)
        {
            if (playerGO)
            {
                gameOver = 1;
            }
            else
            {
                gameOver = 2;
            }
        }
    }

    /*
    void update(void (board::*P1Algo)(), void (board::*P2Algo)())

    continues the game to the next turn

    P1Algo: a pointer to a turn algorithm method that makes a valid move. used for player 1's turns
    P2Algo: a pointer to a turn algorithm method that makes a valid move. used for player 2's turns

    side note: method pointers are weird when you're in the class definition
    */
    void update(void (board::*P1Algo)(), void (board::*P2Algo)()){
        turn++;
        cout << "---------------------\n" << "Turn " << turn << "\n---------------------" << endl;

        if (playerGO)
        {
            (this->*P1Algo)();  //call P1's algorithm on this board object
        }
        else
        {
            (this->*P2Algo)();  //call P2's algorithm on this board object
        }

        checkWin();
        playerGO = !playerGO;   //switches the turn (there are probably more readable ways to do this)
    }

public:
    //constructor
    board(){
        srand(time(0)); //update the random function to be different each time program is run
    }

    /*
    int play(int rsp1, int rsp2, bool p1Start)

    Plays the game

    rsp1: The user's selection for who P1 will be
    rsp2: the user's selection for who P2 will be
    p1Start: P1 goes first if true, P2 if false

    returns: the winning player
    */
    int play(int rsp1, int rsp2, bool p1Start){
        playerGO = p1Start;

        //pointers to the algorithms that P1 and P2 will use
        void (board::*P1Algo)();
        void (board::*P2Algo)();

        switch (rsp1)
            {
            case 0:
                P1Algo = &board::playerTurn;
                break;
            case 1:
                P1Algo = &board::cpuTurn;
                break;
            case 2:
                P1Algo = &board::smarterCpuTurn;
                break;
            
            default:
                cout << ":(" << endl;
                break;
            }


        switch (rsp2)
            {
            case 0:
                P2Algo = &board::playerTurn;
                break;
            case 1:
                P2Algo = &board::cpuTurn;
                break;
            case 2:
                P2Algo = &board::smarterCpuTurn;
                break;
            
            default:
                cout << ":(" << endl;
                break;
            }

        //main game loop
        while (gameOver == 0)
        {
            update(P1Algo, P2Algo);
        }
        
        cout << "-------------------------\n" << "Player " << gameOver << " Wins! \nThey won in " << turn << " turns!" << endl;

        return gameOver;
    }
};


